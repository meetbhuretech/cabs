import { Prisma } from "@prisma/client";
import { BookingError, serializeBooking } from "@/lib/booking";
import { notifyBookingConfirmed, runInBackground } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import {
  createRazorpayOrder,
  fetchRazorpayPayment,
  fromPaise,
  getCurrency,
  getRazorpayKeyIdForClient,
  toPaise,
  verifyPaymentSignature,
} from "@/lib/razorpay";

export async function createPaymentOrderForBooking(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { payment: true },
  });

  if (!booking) {
    throw new BookingError("Booking not found.", 404);
  }

  if (booking.bookingStatus === "CONFIRMED" && booking.paymentStatus === "PAID") {
    throw new BookingError("This booking is already paid and confirmed.", 409);
  }

  if (booking.bookingStatus === "CANCELLED") {
    throw new BookingError("This booking has been cancelled.", 400);
  }

  const amountInRupees = Number(booking.totalAmount);
  const amountInPaise = toPaise(amountInRupees);

  // Reuse an existing unpaid order only if amount still matches.
  if (
    booking.razorpayOrderId &&
    booking.paymentStatus !== "FAILED" &&
    booking.paymentStatus !== "PAID"
  ) {
    return {
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      orderId: booking.razorpayOrderId,
      amount: amountInPaise,
      currency: getCurrency(),
      keyId: getRazorpayKeyIdForClient(),
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      customerPhone: booking.customerPhone,
    };
  }

  const order = await createRazorpayOrder({
    amountInRupees,
    receipt: booking.bookingNumber,
    notes: {
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
    },
  });

  if (order.amount !== amountInPaise) {
    throw new BookingError("Payment amount mismatch. Please try again.", 500);
  }

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: booking.id },
      data: {
        razorpayOrderId: order.id,
        razorpayPaymentId: null,
        razorpaySignature: null,
        paymentStatus: "PENDING",
        bookingStatus: "PENDING_PAYMENT",
      },
    });

    if (booking.payment) {
      await tx.payment.update({
        where: { bookingId: booking.id },
        data: {
          amount: new Prisma.Decimal(amountInRupees),
          currency: getCurrency(),
          status: "PENDING",
          razorpayOrderId: order.id,
          razorpayPaymentId: null,
          razorpaySignature: null,
          notes: "Razorpay order created",
        },
      });
    } else {
      await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: new Prisma.Decimal(amountInRupees),
          currency: getCurrency(),
          status: "PENDING",
          razorpayOrderId: order.id,
        },
      });
    }
  });

  return {
    bookingId: booking.id,
    bookingNumber: booking.bookingNumber,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: getRazorpayKeyIdForClient(),
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone,
  };
}

export async function verifyAndConfirmPayment(input: {
  bookingId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { payment: true },
  });

  if (!booking) {
    throw new BookingError("Booking not found.", 404);
  }

  // Idempotent success path — do not resend emails
  if (
    booking.bookingStatus === "CONFIRMED" &&
    booking.paymentStatus === "PAID" &&
    booking.razorpayPaymentId === input.razorpayPaymentId
  ) {
    return {
      alreadyConfirmed: true,
      booking: serializeBooking(booking),
    };
  }

  if (
    booking.razorpayOrderId &&
    booking.razorpayOrderId !== input.razorpayOrderId
  ) {
    throw new BookingError("Payment order does not match this booking.", 400);
  }

  const signatureValid = verifyPaymentSignature({
    orderId: input.razorpayOrderId,
    paymentId: input.razorpayPaymentId,
    signature: input.razorpaySignature,
  });

  if (!signatureValid) {
    await markPaymentFailed(booking.id, "Invalid payment signature.");
    throw new BookingError("Payment verification failed.", 400);
  }

  const expectedPaise = toPaise(Number(booking.totalAmount));
  const remotePayment = await fetchRazorpayPayment(input.razorpayPaymentId);
  const remoteAmount = Number(remotePayment.amount);
  const remoteOrderId = String(remotePayment.order_id ?? "");
  const remoteStatus = String(remotePayment.status ?? "");

  if (remoteOrderId && remoteOrderId !== input.razorpayOrderId) {
    throw new BookingError("Payment order mismatch.", 400);
  }

  if (remoteAmount !== expectedPaise) {
    await markPaymentFailed(booking.id, "Paid amount did not match booking fare.");
    throw new BookingError("Paid amount does not match booking total.", 400);
  }

  if (!["captured", "authorized"].includes(remoteStatus)) {
    await markPaymentFailed(booking.id, `Payment status: ${remoteStatus}`);
    throw new BookingError("Payment is not completed yet.", 400);
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const current = await tx.booking.findUnique({
        where: { id: booking.id },
      });

      if (!current) {
        throw new BookingError("Booking not found.", 404);
      }

      if (
        current.bookingStatus === "CONFIRMED" &&
        current.paymentStatus === "PAID"
      ) {
        return current;
      }

      const confirmed = await tx.booking.update({
        where: { id: booking.id },
        data: {
          bookingStatus: "CONFIRMED",
          paymentStatus: "PAID",
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          razorpaySignature: input.razorpaySignature,
        },
      });

      await tx.payment.upsert({
        where: { bookingId: booking.id },
        update: {
          status: "PAID",
          amount: new Prisma.Decimal(fromPaise(remoteAmount)),
          currency: getCurrency(),
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          razorpaySignature: input.razorpaySignature,
          method: String(remotePayment.method ?? ""),
          notes: "Payment verified server-side",
        },
        create: {
          bookingId: booking.id,
          amount: new Prisma.Decimal(fromPaise(remoteAmount)),
          currency: getCurrency(),
          status: "PAID",
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          razorpaySignature: input.razorpaySignature,
          method: String(remotePayment.method ?? ""),
          notes: "Payment verified server-side",
        },
      });

      return confirmed;
    });

    // Email failures must never undo a confirmed booking.
    if (
      updated.bookingStatus === "CONFIRMED" &&
      updated.paymentStatus === "PAID"
    ) {
      runInBackground(notifyBookingConfirmed(updated));
    }

    return {
      alreadyConfirmed: false,
      booking: serializeBooking(updated),
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      // Another request confirmed the same payment id — treat as success.
      const existing = await prisma.booking.findUnique({
        where: { id: booking.id },
      });
      if (existing?.paymentStatus === "PAID") {
        return {
          alreadyConfirmed: true,
          booking: serializeBooking(existing),
        };
      }
    }
    throw error;
  }
}

export async function markPaymentFailed(bookingId: string, notes?: string) {
  await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return;
    if (booking.paymentStatus === "PAID") return;

    await tx.booking.update({
      where: { id: bookingId },
      data: {
        paymentStatus: "FAILED",
        bookingStatus: "PENDING_PAYMENT",
      },
    });

    await tx.payment.updateMany({
      where: { bookingId, status: { not: "PAID" } },
      data: {
        status: "FAILED",
        notes: notes ?? "Payment failed",
      },
    });
  });
}

export async function applyWebhookPaymentCaptured(input: {
  orderId?: string;
  paymentId: string;
  amountPaise: number;
  method?: string;
}) {
  if (!input.orderId) return;

  const booking = await prisma.booking.findFirst({
    where: { razorpayOrderId: input.orderId },
  });
  if (!booking) return;

  if (booking.paymentStatus === "PAID" && booking.bookingStatus === "CONFIRMED") {
    return;
  }

  const expectedPaise = toPaise(Number(booking.totalAmount));
  if (input.amountPaise !== expectedPaise) {
    await markPaymentFailed(booking.id, "Webhook amount mismatch.");
    return;
  }

  const updated = await prisma.$transaction(async (tx) => {
    const confirmed = await tx.booking.update({
      where: { id: booking.id },
      data: {
        bookingStatus: "CONFIRMED",
        paymentStatus: "PAID",
        razorpayPaymentId: input.paymentId,
      },
    });

    await tx.payment.updateMany({
      where: { bookingId: booking.id },
      data: {
        status: "PAID",
        razorpayPaymentId: input.paymentId,
        razorpayOrderId: input.orderId,
        method: input.method,
        notes: "Confirmed via Razorpay webhook payment.captured",
      },
    });

    return confirmed;
  });

  runInBackground(notifyBookingConfirmed(updated));
}

export async function applyWebhookPaymentFailed(input: {
  orderId?: string;
  paymentId?: string;
}) {
  if (!input.orderId) return;

  const booking = await prisma.booking.findFirst({
    where: { razorpayOrderId: input.orderId },
  });
  if (!booking || booking.paymentStatus === "PAID") return;

  await markPaymentFailed(
    booking.id,
    `Webhook payment.failed${input.paymentId ? ` (${input.paymentId})` : ""}`,
  );
}

export async function applyWebhookRefundCreated(input: {
  paymentId?: string;
}) {
  if (!input.paymentId) return;

  const booking = await prisma.booking.findFirst({
    where: { razorpayPaymentId: input.paymentId },
  });
  if (!booking) return;

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: "REFUNDED",
      },
    });

    await tx.payment.updateMany({
      where: { bookingId: booking.id },
      data: {
        status: "REFUNDED",
        notes: "Refund recorded via Razorpay webhook refund.created",
      },
    });
  });
}
