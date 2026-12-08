"use client";

import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui";
import { siteConfig } from "@/config/site";
import {
  buildTelUrl,
  buildWhatsAppBookingMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

type ContactActionsProps = {
  fullWidth?: boolean;
  showWhatsApp?: boolean;
  showCall?: boolean;
  whatsappPrefill?: {
    customerName?: string;
    pickupLocation?: string;
    destination?: string;
    pickupDate?: string;
    pickupTime?: string;
    passengers?: string | number;
    vehicleName?: string;
    estimatedFare?: string | number | null;
  };
  className?: string;
};

export function ContactActions({
  fullWidth = false,
  showWhatsApp = true,
  showCall = true,
  whatsappPrefill,
  className,
}: ContactActionsProps) {
  const telHref = buildTelUrl(siteConfig.phone);

  const whatsappHref = buildWhatsAppUrl(
    whatsappPrefill
      ? buildWhatsAppBookingMessage({
          customerName: whatsappPrefill.customerName || "Customer",
          pickupLocation: whatsappPrefill.pickupLocation || "Pickup",
          destination: whatsappPrefill.destination || "Destination",
          pickupDate: whatsappPrefill.pickupDate || "To be decided",
          pickupTime: whatsappPrefill.pickupTime || "To be decided",
          passengers: whatsappPrefill.passengers || 1,
          vehicleName: whatsappPrefill.vehicleName || "Any suitable cab",
          estimatedFare: whatsappPrefill.estimatedFare,
        })
      : `Hello ${siteConfig.name}, I would like to enquire about a cab booking.`,
    siteConfig.whatsappNumber,
  );

  return (
    <div
      className={`flex flex-col gap-2 sm:flex-row ${fullWidth ? "" : ""} ${className || ""}`}
    >
      {showCall && telHref && (
        <Button
          href={telHref}
          variant="outline"
          size="lg"
          fullWidth={fullWidth}
          className={fullWidth ? "" : "sm:w-auto"}
          leftIcon={<Phone className="h-4 w-4 text-brand-primary" aria-hidden />}
        >
          Call Now
        </Button>
      )}
      {showWhatsApp && whatsappHref && (
        <Button
          href={whatsappHref}
          variant="primary"
          size="lg"
          fullWidth={fullWidth}
          className={fullWidth ? "" : "sm:w-auto"}
          target="_blank"
          rel="noopener noreferrer"
          leftIcon={<MessageCircle className="h-4 w-4" aria-hidden />}
        >
          Book via WhatsApp
        </Button>
      )}
    </div>
  );
}
