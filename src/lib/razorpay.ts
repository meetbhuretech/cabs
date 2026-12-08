import crypto from "crypto";
import Razorpay from "razorpay";
import { BookingError } from "@/lib/booking";

export type RazorpayOrderResult = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
};

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new BookingError(
      "Payment service is not configured. Please try again later.",
      503,
    );
  }
  return value;
}

export function getRazorpayKeyIdForClient(): string {
  return requireEnv("NEXT_PUBLIC_RAZORPAY_KEY_ID");
}

export function getCurrency(): string {
  return process.env.NEXT_PUBLIC_CURRENCY?.trim() || "INR";
}

export function getRazorpayClient() {
  const key_id = requireEnv("RAZORPAY_KEY_ID");
  const key_secret = requireEnv("RAZORPAY_KEY_SECRET");

  return new Razorpay({
    key_id,
    key_secret,
  });
}

/** Convert rupees to paise for Razorpay amounts. */
export function toPaise(amountInRupees: number): number {
  return Math.round(Number(amountInRupees) * 100);
}

export function fromPaise(amountInPaise: number): number {
  return Math.round(amountInPaise) / 100;
}

export async function createRazorpayOrder(input: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResult> {
  const amount = toPaise(input.amountInRupees);
  if (!Number.isFinite(amount) || amount < 100) {
    throw new BookingError("Invalid payment amount.", 400);
  }

  const razorpay = getRazorpayClient();
  const order = (await razorpay.orders.create({
    amount,
    currency: getCurrency(),
    receipt: input.receipt.slice(0, 40),
    notes: input.notes,
    payment_capture: true,
  })) as {
    id: string;
    amount: number | string;
    currency: string;
    receipt?: string;
    status?: string;
  };

  return {
    id: String(order.id),
    amount: Number(order.amount),
    currency: String(order.currency),
    receipt: String(order.receipt ?? input.receipt),
    status: String(order.status ?? "created"),
  };
}

export function verifyPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = requireEnv("RAZORPAY_KEY_SECRET");
  const payload = `${input.orderId}|${input.paymentId}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(input.signature),
    );
  } catch {
    return false;
  }
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  if (!signatureHeader) return false;

  const secret = requireEnv("RAZORPAY_WEBHOOK_SECRET");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signatureHeader),
    );
  } catch {
    return false;
  }
}

export async function fetchRazorpayPayment(paymentId: string) {
  const razorpay = getRazorpayClient();
  return razorpay.payments.fetch(paymentId);
}
