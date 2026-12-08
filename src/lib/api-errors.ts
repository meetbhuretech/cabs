import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { BookingError } from "@/lib/booking";

const GENERIC_ERROR = "Unable to complete your request. Please try again.";

function scrubSecrets(value: string) {
  return value
    .replaceAll(process.env.DATABASE_URL || "___none___", "[redacted]")
    .replaceAll(process.env.RAZORPAY_KEY_SECRET || "___none___", "[redacted]")
    .replaceAll(
      process.env.RAZORPAY_WEBHOOK_SECRET || "___none___",
      "[redacted]",
    )
    .replaceAll(process.env.RESEND_API_KEY || "___none___", "[redacted]")
    .replaceAll(process.env.CRON_SECRET || "___none___", "[redacted]");
}

export function logServerError(scope: string, error: unknown) {
  if (error instanceof Error) {
    console.error(`[${scope}]`, scrubSecrets(error.message), error.stack);
    return;
  }
  console.error(`[${scope}]`, error);
}

export function toErrorResponse(scope: string, error: unknown) {
  logServerError(scope, error);

  if (error instanceof BookingError) {
    return NextResponse.json(
      { success: false, error: error.publicMessage },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: error.issues[0]?.message ?? "Invalid request details.",
      },
      { status: 400 },
    );
  }

  // Prisma / DB / unexpected errors — never leak internals
  return NextResponse.json(
    { success: false, error: GENERIC_ERROR },
    { status: 500 },
  );
}
