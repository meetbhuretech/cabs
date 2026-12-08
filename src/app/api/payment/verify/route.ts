import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/api-errors";
import { BookingError } from "@/lib/booking";
import { verifyAndConfirmPayment } from "@/lib/payment";
import { verifyPaymentSchema } from "@/lib/validation";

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

    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      throw new BookingError(
        parsed.error.issues[0]?.message ?? "Invalid verification payload.",
        400,
      );
    }

    const result = await verifyAndConfirmPayment({
      bookingId: parsed.data.bookingId,
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      razorpaySignature: parsed.data.razorpay_signature,
    });

    return NextResponse.json({
      success: true,
      data: {
        alreadyConfirmed: result.alreadyConfirmed,
        booking: result.booking,
      },
    });
  } catch (error) {
    return toErrorResponse("api/payment/verify", error);
  }
}
