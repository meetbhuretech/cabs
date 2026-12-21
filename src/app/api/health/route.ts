import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Lightweight health endpoint for uptime checks.
 * Reports whether the Worker can see AUTH_SECRET and ping Postgres.
 * Does not expose secret values or connection strings.
 */
export async function GET() {
  const hasAuthSecret = (process.env.AUTH_SECRET?.trim() || "").length >= 32;
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

  let database: "ok" | "error" | "unconfigured" = "unconfigured";
  let databaseError = "";
  if (hasDatabaseUrl) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "ok";
    } catch (error) {
      database = "error";
      const message = error instanceof Error ? error.message : String(error);
      if (/EAUTHTIMEOUT|08006|timeout while waiting/i.test(message)) {
        databaseError = "timeout";
      } else if (/ssl|certificate/i.test(message)) {
        databaseError = "ssl";
      } else if (/password authentication|28P01/i.test(message)) {
        databaseError = "auth";
      } else if (/Can't reach|ENOTFOUND|P1001/i.test(message)) {
        databaseError = "unreachable";
      } else {
        databaseError = "query";
      }
    }
  }

  return NextResponse.json({
    success: database === "ok" && hasAuthSecret,
    status: database === "ok" && hasAuthSecret ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    hasAuthSecret,
    database,
    ...(databaseError ? { databaseError } : {}),
  });
}
