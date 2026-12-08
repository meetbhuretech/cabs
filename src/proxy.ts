import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth-token";

/**
 * Optimistic admin gate. It only checks that a correctly signed, unexpired
 * session cookie is present, so unauthenticated visitors never reach admin
 * pages. The authoritative check (session row, active admin, role) happens in
 * `requireAdmin()` on the server for every page, action and handler.
 */

const LOGIN_PATH = "/admin/login";
const PUBLIC_ADMIN_PATHS = new Set([LOGIN_PATH, "/admin/forgot-password"]);

function withAdminHeaders(response: NextResponse) {
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const normalizedPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (PUBLIC_ADMIN_PATHS.has(normalizedPath)) {
    return withAdminHeaders(NextResponse.next());
  }

  const session = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE_NAME)?.value,
  );

  if (!session) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    if (request.method === "GET" && normalizedPath !== "/admin") {
      loginUrl.searchParams.set("next", `${normalizedPath}${search}`);
    }
    return withAdminHeaders(NextResponse.redirect(loginUrl));
  }

  return withAdminHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
