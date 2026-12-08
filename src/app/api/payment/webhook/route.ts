import { NextResponse } from "next/server";
import { logServerError } from "@/lib/api-errors";
import {
  applyWebhookPaymentCaptured,
  applyWebhookPaymentFailed,
  applyWebhookRefundCreated,
} from "@/lib/payment";
import { verifyWebhookSignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { success: false, error: "Invalid webhook signature." },
        { status: 400 },
      );
    }

    let payload: {
      event?: string;
      payload?: {
        payment?: { entity?: Record<string, unknown> };
        refund?: { entity?: Record<string, unknown> };
      };
    };

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid webhook payload." },
        { status: 400 },
      );
    }

    const event = payload.event;
    const payment = payload.payload?.payment?.entity;
    const refund = payload.payload?.refund?.entity;

    switch (event) {
      case "payment.captured": {
        await applyWebhookPaymentCaptured({
          orderId: payment?.order_id ? String(payment.order_id) : undefined,
          paymentId: payment?.id ? String(payment.id) : "",
          amountPaise: Number(payment?.amount ?? 0),
          method: payment?.method ? String(payment.method) : undefined,
        });
        break;
      }
      case "payment.failed": {
        await applyWebhookPaymentFailed({
          orderId: payment?.order_id ? String(payment.order_id) : undefined,
          paymentId: payment?.id ? String(payment.id) : undefined,
        });
        break;
      }
      case "refund.created": {
        await applyWebhookRefundCreated({
          paymentId: refund?.payment_id
            ? String(refund.payment_id)
            : payment?.id
              ? String(payment.id)
              : undefined,
        });
        break;
      }
      default:
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logServerError("api/payment/webhook", error);
    return NextResponse.json(
      { success: false, error: "Unable to process webhook." },
      { status: 500 },
    );
  }
}
