import { jwtVerify, SignJWT } from "jose";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Session token helpers. Deliberately free of Prisma / Node-only imports so
 * they stay portable outside server modules that touch the database.
 *
 * The cookie holds a signed token that only references a server-side
 * `AdminSession` row. Admin details are always loaded from the database.
 */

/**
 * Same cookie name in dev and production. `__Host-` was rejected on the
 * Cloudflare Worker (login succeeded in the DB, then cookies().set threw).
 */
export const SESSION_COOKIE_NAME = "jrc_admin_session";

/** Session lifetime without "Remember me": 12 hours (cookie ends with the browser session). */
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

/** Session lifetime with "Remember me": 30 days. */
export const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 30;

const ISSUER = "jrajcab";
const AUDIENCE = "jrajcab-admin";

export type SessionTokenPayload = {
  sessionId: string;
  adminId: string;
};

function readAuthSecret(): string {
  const fromProcess = process.env.AUTH_SECRET?.trim() ?? "";
  if (fromProcess) return fromProcess;

  try {
    const value = (getCloudflareContext().env as Record<string, unknown>)
      .AUTH_SECRET;
    return typeof value === "string" ? value.trim() : "";
  } catch {
    return "";
  }
}

function getSecretKey(): Uint8Array {
  const secret = readAuthSecret();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or too short. Set a random value of at least 32 characters.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionTokenPayload,
  ttlSeconds: number,
): Promise<string> {
  return new SignJWT({ sid: payload.sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.adminId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(getSecretKey());
}

/** Returns the payload for a valid, unexpired token, otherwise `null`. Never throws. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<SessionTokenPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    if (typeof payload.sid !== "string" || typeof payload.sub !== "string") {
      return null;
    }

    return { sessionId: payload.sid, adminId: payload.sub };
  } catch {
    return null;
  }
}
