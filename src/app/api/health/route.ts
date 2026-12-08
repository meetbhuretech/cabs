import { NextResponse } from "next/server";

/**
 * Lightweight health endpoint for uptime checks.
 * Does not expose secrets or internal configuration.
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
