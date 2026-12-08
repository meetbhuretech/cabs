import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/api-errors";
import { BookingError } from "@/lib/booking";
import { assertNoSecretsInPayload } from "@/lib/env";
import { createPaymentOrderForBooking } from "@/lib/payment";
import { createPaymentOrderSchema } from "@/lib/validation";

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

    const parsed = createPaymentOrderSchema.safeParse(body);
    if (!parsed.success) {
      throw new BookingError(
        parsed.error.issues[0]?.message ?? "Invalid payment request.",
        400,
      );
    }

    const order = await createPaymentOrderForBooking(parsed.data.bookingId);

    const payload = {
      success: true,
      data: {
        bookingId: order.bookingId,
        bookingNumber: order.bookingNumber,
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        keyId: order.keyId,
        prefill: {
          name: order.customerName,
          email: order.customerEmail,
          contact: order.customerPhone,
        },
      },
    };
    assertNoSecretsInPayload(payload);

    return NextResponse.json(payload);
  } catch (error) {
    return toErrorResponse("api/payment/create-order", error);
  }
}
