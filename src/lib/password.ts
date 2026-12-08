import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, passwordHash);
  } catch {
    return false;
  }
}

let dummyHashPromise: Promise<string> | undefined;

/**
 * Real bcrypt hash of a random value. Compared against when an email does not
 * exist so login takes roughly the same time either way (no account enumeration).
 */
export function getDummyPasswordHash(): Promise<string> {
  dummyHashPromise ??= bcrypt.hash(
    `${Math.random()}-${Date.now()}`,
    BCRYPT_COST,
  );
  return dummyHashPromise;
}
