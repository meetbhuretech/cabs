/**
 * Central env access.
 * Secrets must only be read from server-side modules.
 */

function read(name: string): string {
  return process.env[name]?.trim() || "";
}

export function getAppUrl() {
  const url = read("NEXT_PUBLIC_APP_URL") || "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export function getSiteName() {
  return read("NEXT_PUBLIC_SITE_NAME") || "JRajCab";
}

export function getBusinessEmail() {
  return read("NEXT_PUBLIC_BUSINESS_EMAIL") || "bookings@jrajcab.com";
}

export function getBusinessAddress() {
  return (
    read("NEXT_PUBLIC_BUSINESS_ADDRESS") || "Ring Road, Surat, Gujarat 395002"
  );
}

export function getPublicEnvSummary() {
  return {
    appUrl: getAppUrl(),
    siteName: getSiteName(),
    currency: read("NEXT_PUBLIC_CURRENCY") || "INR",
    businessPhone: read("NEXT_PUBLIC_BUSINESS_PHONE"),
    whatsappNumber: read("NEXT_PUBLIC_WHATSAPP_NUMBER"),
    businessEmail: getBusinessEmail(),
    businessAddress: getBusinessAddress(),
    razorpayKeyId: read("NEXT_PUBLIC_RAZORPAY_KEY_ID"),
    googleMapsApiKey: read("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"),
  };
}

/** Assert a value is never a known secret (defense-in-depth for API responses). */
export function assertNoSecretsInPayload(payload: unknown) {
  const serialized = JSON.stringify(payload ?? {});
  const forbidden = [
    process.env.DATABASE_URL,
    process.env.RAZORPAY_KEY_SECRET,
    process.env.RAZORPAY_WEBHOOK_SECRET,
    process.env.RESEND_API_KEY,
    process.env.CRON_SECRET,
  ].filter(Boolean) as string[];

  for (const secret of forbidden) {
    if (secret.length >= 8 && serialized.includes(secret)) {
      throw new Error("Refusing to return a payload that may contain secrets.");
    }
  }
}
