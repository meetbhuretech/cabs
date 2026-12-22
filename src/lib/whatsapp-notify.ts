import "server-only";

/**
 * Staff alerts over the WhatsApp Business Cloud API (Meta).
 *
 * Messages to the owner are business-initiated, so WhatsApp only accepts
 * pre-approved TEMPLATES (see `WHATSAPP_SETUP` in .env.example for the exact
 * template bodies). Everything here is optional: with no credentials set it is
 * a silent no-op, and failures are logged, never thrown, so a WhatsApp outage
 * can never block saving an enquiry or booking.
 */

const DEFAULT_API_VERSION = "v21.0";
const DEFAULT_LANGUAGE = "en";
const REQUEST_TIMEOUT_MS = 10_000;

function read(name: string): string {
  return process.env[name]?.trim() || "";
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Normalises to an international number without "+" (10-digit => India). */
function toInternational(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function getRecipients(): string[] {
  const configured = read("WHATSAPP_NOTIFY_TO") || read("NEXT_PUBLIC_WHATSAPP_NUMBER");
  return configured
    .split(",")
    .map(toInternational)
    .filter((number) => number.length >= 11);
}

export function isWhatsAppAlertConfigured(): boolean {
  return Boolean(
    read("WHATSAPP_CLOUD_TOKEN") &&
      read("WHATSAPP_PHONE_NUMBER_ID") &&
      getRecipients().length > 0,
  );
}

/** Template parameters cannot contain newlines/tabs or long runs of spaces. */
function cleanParam(value: string | number | null | undefined, max = 300): string {
  const text = String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!text) return "-";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

async function sendTemplate(input: {
  scope: string;
  template: string;
  params: Array<string | number | null | undefined>;
}): Promise<boolean> {
  if (!isWhatsAppAlertConfigured()) return false;

  const token = read("WHATSAPP_CLOUD_TOKEN");
  const phoneNumberId = read("WHATSAPP_PHONE_NUMBER_ID");
  const version = read("WHATSAPP_API_VERSION") || DEFAULT_API_VERSION;
  const language = read("WHATSAPP_TEMPLATE_LANGUAGE") || DEFAULT_LANGUAGE;
  const url = `https://graph.facebook.com/${version}/${phoneNumberId}/messages`;

  let allSent = true;
  for (const to of getRecipients()) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to,
          type: "template",
          template: {
            name: input.template,
            language: { code: language },
            components: [
              {
                type: "body",
                parameters: input.params.map((param) => ({
                  type: "text",
                  text: cleanParam(param),
                })),
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        console.error(
          `[whatsapp:${input.scope}] HTTP ${response.status}`,
          detail.slice(0, 500),
        );
        allSent = false;
      }
    } catch (error) {
      console.error(`[whatsapp:${input.scope}] Failed to send:`, error);
      allSent = false;
    }
  }
  return allSent;
}

export type WhatsAppEnquiryDetails = {
  name: string;
  phone: string;
  email?: string | null;
  message: string;
};

/** Template `new_enquiry` — body variables {{1}}..{{4}}. */
export function sendEnquiryWhatsAppAlert(details: WhatsAppEnquiryDetails) {
  return sendTemplate({
    scope: "enquiry",
    template: read("WHATSAPP_TEMPLATE_ENQUIRY") || "new_enquiry",
    params: [details.name, details.phone, details.email || "Not provided", details.message],
  });
}

export type WhatsAppBookingDetails = {
  bookingNumber: string;
  customerName: string;
  customerPhone: string;
  pickupLocation: string;
  destination: string;
  pickupDate: string;
  pickupTime: string;
  vehicleName: string;
  passengers: number;
  totalAmount: number;
  paymentStatus: string;
};

/** Template `new_booking` — body variables {{1}}..{{11}}. */
export function sendBookingWhatsAppAlert(details: WhatsAppBookingDetails) {
  const fare = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(details.totalAmount);

  return sendTemplate({
    scope: "booking",
    template: read("WHATSAPP_TEMPLATE_BOOKING") || "new_booking",
    params: [
      details.bookingNumber,
      details.customerName,
      details.customerPhone,
      details.pickupLocation,
      details.destination,
      details.pickupDate,
      details.pickupTime,
      details.vehicleName,
      details.passengers,
      fare,
      details.paymentStatus,
    ],
  });
}
