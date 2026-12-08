export type WhatsAppBookingMessageInput = {
  customerName: string;
  pickupLocation: string;
  destination: string;
  pickupDate: string;
  pickupTime: string;
  passengers: string | number;
  vehicleName: string;
  estimatedFare?: string | number | null;
};

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function getWhatsAppNumber() {
  return (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() ||
    ""
  );
}

export function getBusinessPhone() {
  return (
    process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
    ""
  );
}

export function formatPhoneDisplay(phone: string) {
  const digits = digitsOnly(phone);
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

export function buildWhatsAppBookingMessage(
  input: WhatsAppBookingMessageInput,
) {
  const fare =
    input.estimatedFare === null ||
    input.estimatedFare === undefined ||
    input.estimatedFare === ""
      ? "To be confirmed"
      : typeof input.estimatedFare === "number"
        ? new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
          }).format(input.estimatedFare)
        : String(input.estimatedFare);

  return [
    `Hello JRajCab, I would like to book a cab.`,
    ``,
    `Customer: ${input.customerName}`,
    `Pickup: ${input.pickupLocation}`,
    `Destination: ${input.destination}`,
    `Date: ${input.pickupDate}`,
    `Time: ${input.pickupTime}`,
    `Passengers: ${input.passengers}`,
    `Vehicle: ${input.vehicleName}`,
    `Estimated Fare: ${fare}`,
    ``,
    `Please confirm availability.`,
  ].join("\n");
}

export function buildWhatsAppUrl(message: string, phone = getWhatsAppNumber()) {
  const number = digitsOnly(phone);
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone = getBusinessPhone()) {
  const number = digitsOnly(phone);
  if (!number) return "";
  return `tel:+${number.startsWith("91") ? number : `91${number}`}`;
}
