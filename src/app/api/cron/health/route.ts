import { NextResponse } from "next/server";
import { logServerError } from "@/lib/api-errors";

/**
 * Optional protected cron/health endpoint.
 * Requires Authorization: Bearer ${CRON_SECRET}
 */
export async function GET(request: Request) {
  try {
    const secret = process.env.CRON_SECRET?.trim();
    if (!secret) {
      return NextResponse.json(
        { success: false, error: "Cron is not configured." },
        { status: 503 },
      );
    }

    const header = request.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

    if (!token || token !== secret) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logServerError("api/cron/health", error);
    return NextResponse.json(
      { success: false, error: "Unable to complete request." },
      { status: 500 },
    );
  }
}
