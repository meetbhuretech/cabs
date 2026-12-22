/**
 * Central env access.
 * Secrets must only be read from server-side modules.
 */

function read(name: string): string {
  return process.env[name]?.trim() || "";
}

/** Public URL of the live Worker. Used when a production build still has localhost. */
const LIVE_SITE_URL = "https://cabs.meetbhuretech.workers.dev";

function isLocalhostUrl(url: string) {
  return /localhost|127\.0\.0\.1/i.test(url);
}

export function getAppUrl() {
  const url = (read("NEXT_PUBLIC_APP_URL") || "http://localhost:3000").replace(
    /\/$/,
    "",
  );

  // Cloudflare Builds often copy .env, so NEXT_PUBLIC_APP_URL is baked in as
  // localhost. Sitemap/robots/canonicals then tell crawlers to curl
  // http://localhost:3000 — which fails from the internet.
  if (isLocalhostUrl(url) && process.env.NODE_ENV === "production") {
    return LIVE_SITE_URL;
  }

  return url;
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
    process.env.WHATSAPP_CLOUD_TOKEN,
    process.env.CRON_SECRET,
  ].filter(Boolean) as string[];

  for (const secret of forbidden) {
    if (secret.length >= 8 && serialized.includes(secret)) {
      throw new Error("Refusing to return a payload that may contain secrets.");
    }
  }
}
