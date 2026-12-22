import { NextResponse } from "next/server";
import {
  createBooking,
  serializeBooking,
} from "@/lib/booking";
import { toErrorResponse } from "@/lib/api-errors";
import { assertNoSecretsInPayload } from "@/lib/env";
import { notifyBookingConfirmed, runInBackground } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 },
      );
    }

    // Pricing is recalculated on the server — ignore any client-sent amounts.
    if (body && typeof body === "object") {
      const unsafe = body as Record<string, unknown>;
      delete unsafe.totalAmount;
      delete unsafe.baseFare;
      delete unsafe.pricePerKm;
      delete unsafe.driverAllowance;
      delete unsafe.tollCharges;
      delete unsafe.parkingCharges;
      delete unsafe.paymentStatus;
      delete unsafe.bookingStatus;
      delete unsafe.bookingNumber;
      delete unsafe.razorpayOrderId;
      delete unsafe.razorpayPaymentId;
      delete unsafe.razorpaySignature;
    }

    const { booking, pricing, created } = await createBooking(body);
    if (created) {
      runInBackground(notifyBookingConfirmed(booking));
    }
    const payload = {
      success: true,
      data: {
        booking: serializeBooking(booking),
        pricing,
      },
    };
    assertNoSecretsInPayload(payload);

    return NextResponse.json(payload, { status: 201 });
  } catch (error) {
    return toErrorResponse("api/bookings/create", error);
  }
}
