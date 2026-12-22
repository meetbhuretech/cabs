import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  AdminForbiddenError,
  can,
  type Permission,
} from "@/lib/permissions";
import { getDummyPasswordHash, verifyPassword } from "@/lib/password";
import {
  REMEMBER_TTL_SECONDS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth-token";
import type { SessionAdmin } from "@/types/admin";

export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_HOME_PATH = "/admin/dashboard";

// ---------------------------------------------------------------------------
// Login throttling (best effort)
//
// State is per server instance, so on serverless platforms this slows down
// brute force but does not replace an edge/WAF rate limit.
// ---------------------------------------------------------------------------

const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function throttleKey(ip: string, email: string) {
  return `${ip}|${email}`;
}

export function isLoginThrottled(ip: string, email: string): boolean {
  const key = throttleKey(ip, email);
  const entry = failedAttempts.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failedAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedLogin(ip: string, email: string) {
  const key = throttleKey(ip, email);
  const now = Date.now();
  const entry = failedAttempts.get(key);

  if (!entry || entry.resetAt <= now) {
    if (failedAttempts.size > 5000) failedAttempts.clear();
    failedAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown"
  );
}

// ---------------------------------------------------------------------------
// Credentials
// ---------------------------------------------------------------------------

export type AuthenticationResult =
  | { ok: true; admin: SessionAdmin }
  | { ok: false; reason: "invalid" | "inactive" | "throttled" };

/**
 * Verifies credentials. Always performs one bcrypt comparison, whether or not the
 * email exists, and returns the same "invalid" result for unknown email and wrong
 * password.
 */
export async function authenticateAdmin(
  email: string,
  password: string,
  ip: string,
): Promise<AuthenticationResult> {
  if (isLoginThrottled(ip, email)) {
    return { ok: false, reason: "throttled" };
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      passwordHash: true,
    },
  });

  const passwordMatches = await verifyPassword(
    password,
    admin?.passwordHash ?? (await getDummyPasswordHash()),
  );

  if (!admin || !passwordMatches) {
    recordFailedLogin(ip, email);
    return { ok: false, reason: "invalid" };
  }

  if (!admin.isActive) {
    return { ok: false, reason: "inactive" };
  }

  failedAttempts.delete(throttleKey(ip, email));

  return {
    ok: true,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };
}

// ---------------------------------------------------------------------------
// Session lifecycle
// ---------------------------------------------------------------------------

export async function createAdminSession(
  adminId: string,
  remember: boolean,
): Promise<void> {
  const ttlSeconds = remember ? REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS;
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  // Sequential writes — `$transaction` + pg `maxUses: 1` on Cloudflare Workers
  // often fails after a successful password check.
  const session = await prisma.adminSession.create({
    data: { adminId, expiresAt },
  });
  await prisma.adminUser.update({
    where: { id: adminId },
    data: { lastLoginAt: new Date() },
  });
  await prisma.adminSession
    .deleteMany({ where: { expiresAt: { lt: new Date() } } })
    .catch(() => undefined);

  const token = await signSessionToken(
    { sessionId: session.id, adminId },
    ttlSeconds,
  );

  (await cookies()).set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // "Remember me" => persistent cookie. Otherwise a browser-session cookie.
    ...(remember ? { maxAge: ttlSeconds } : {}),
  });
}

/** Revokes the server-side session and removes the cookie. Safe to call when logged out. */
export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const payload = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value,
  );

  if (payload) {
    await prisma.adminSession.deleteMany({ where: { id: payload.sessionId } });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves the current admin from the session cookie and the database.
 * Returns `null` when the cookie is missing/invalid, the session was revoked or
 * expired, or the admin has been deactivated. Memoised per request.
 */
function isNextDynamicBailout(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
  );
}

/**
 * Resolves the session. Returns `null` only when the visitor is genuinely
 * logged out (no/invalid cookie, revoked, expired or deactivated). Database or
 * configuration failures THROW, so callers can tell "logged out" apart from
 * "could not check right now".
 */
const loadAdminSession = cache(async (): Promise<SessionAdmin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const session = await prisma.adminSession.findUnique({
    where: { id: payload.sessionId },
    select: {
      expiresAt: true,
      admin: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (
    !session ||
    session.expiresAt.getTime() <= Date.now() ||
    session.admin.id !== payload.adminId ||
    !session.admin.isActive
  ) {
    return null;
  }

  const { id, name, email, role } = session.admin;
  return { id, name, email, role };
});

/**
 * Lenient lookup for the login page: any failure counts as "logged out" so the
 * sign-in form always renders (production has no error overlay).
 */
export const getAdminSession = cache(async (): Promise<SessionAdmin | null> => {
  try {
    return await loadAdminSession();
  } catch (error) {
    // Next.js uses this throw as the signal that a route must be dynamic.
    // Swallowing it makes `next build` log every admin page as a cookie error.
    if (isNextDynamicBailout(error)) throw error;
    console.error("[admin-session]", error);
    return null;
  }
});

// ---------------------------------------------------------------------------
// Data access guards — call these in every admin page, action and route handler
// ---------------------------------------------------------------------------

/** Redirects to the login page when there is no valid admin session. */
export async function requireAdmin(): Promise<SessionAdmin> {
  let admin: SessionAdmin | null;
  try {
    admin = await loadAdminSession();
  } catch (error) {
    if (isNextDynamicBailout(error)) throw error;
    // A database hiccup (common on slow mobile connections) must not look like
    // a logout: the cookie is still valid. Show the retry screen instead of
    // bouncing a signed-in admin to the login page.
    console.error("[admin-session]", error);
    throw new Error(
      "Could not verify your admin session right now. Please try again.",
      { cause: error },
    );
  }
  if (!admin) redirect(ADMIN_LOGIN_PATH);
  return admin;
}

/**
 * Like `requireAdmin`, but also enforces a permission.
 * Throws `AdminForbiddenError` when the role lacks it (map to a 403 in handlers).
 */
export async function requirePermission(
  permission: Permission,
): Promise<SessionAdmin> {
  const admin = await requireAdmin();
  if (!can(admin.role, permission)) {
    throw new AdminForbiddenError(permission);
  }
  return admin;
}

/**
 * Only allows same-site admin paths as post-login destinations (no open redirects).
 */
export function getSafeAdminRedirect(next: string | null | undefined): string {
  if (
    !next ||
    !next.startsWith("/admin/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    next.startsWith(ADMIN_LOGIN_PATH)
  ) {
    return ADMIN_HOME_PATH;
  }
  return next;
}
