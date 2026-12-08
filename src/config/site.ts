import {
  getAppUrl,
  getBusinessAddress,
  getBusinessEmail,
  getSiteName,
} from "@/lib/env";
import {
  formatPhoneDisplay,
  getBusinessPhone,
  getWhatsAppNumber,
} from "@/lib/whatsapp";

const businessPhone = getBusinessPhone() || "+919876543210";
const whatsappNumber = getWhatsAppNumber() || businessPhone;

export const siteConfig = {
  name: getSiteName(),
  url: getAppUrl(),
  tagline: "Reliable Cab Service For Every Journey",
  description:
    "Book comfortable local, airport and outstation rides with trusted drivers and a well-maintained fleet.",
  phone: businessPhone.startsWith("+")
    ? businessPhone
    : `+${businessPhone.replace(/\D/g, "")}`,
  phoneDisplay: formatPhoneDisplay(businessPhone),
  whatsappNumber,
  email: getBusinessEmail(),
  address: getBusinessAddress(),
  city: "Surat",
  bookingAnchor: "/#book",
  hours: "Available 24 hours, every day",
};
