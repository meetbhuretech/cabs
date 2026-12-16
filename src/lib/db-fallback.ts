/**
 * Log database failures without dumping Error objects to console.error.
 * Next.js DevTools treats `console.error(error)` as a page-breaking console error,
 * even when the caller already caught the failure and fell back to static data.
 */
export function logDbFallback(scope: string, error: unknown) {
  const message =
    error instanceof Error ? error.message.split("\n")[0] : String(error);
  const missingDatabaseUrl =
    /database_url is not set|environment variable not found: database_url/i.test(
      message,
    );
  const unreachable =
    /can't reach database server|p1001|enotfound|econnrefused|etimedout/i.test(
      message,
    );

  if (missingDatabaseUrl) {
    console.warn(
      `[${scope}] DATABASE_URL is missing — using static fallback. ` +
        "On Cloudflare Workers Builds, add DATABASE_URL in Settings > Build > " +
        "Build variables and secrets (build time) and Settings > Variables and Secrets (runtime).",
    );
    return;
  }

  if (unreachable) {
    console.warn(
      `[${scope}] Database unreachable — using static fallback. ` +
        "For Supabase on IPv4 networks, use the Session/Transaction pooler URL from " +
        "Project → Connect (not the direct db.*.supabase.co:5432 host).",
    );
    return;
  }

  console.warn(`[${scope}] Query failed — using static fallback: ${message}`);
}
