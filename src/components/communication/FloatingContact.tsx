"use client";

import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingContact() {
  const telHref = buildTelUrl(siteConfig.phone);
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${siteConfig.name}, I would like to enquire about a cab booking.`,
    siteConfig.whatsappNumber,
  );

  if (!telHref && !whatsappHref) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed z-[60]",
        "right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:right-5 sm:bottom-6",
        "flex flex-col items-stretch gap-2.5",
      )}
      aria-label="Quick contact"
    >
      {telHref && (
        <a
          href={telHref}
          className={cn(
            "pointer-events-auto inline-flex h-12 items-center justify-center gap-2",
            "rounded-full bg-brand-navy px-4 text-white",
            "shadow-lg shadow-brand-navy/40 ring-1 ring-white/15",
            "text-sm font-semibold transition-transform duration-200",
            "active:scale-95 sm:hover:-translate-y-0.5 sm:hover:shadow-xl",
            "animate-soft-pulse",
          )}
          aria-label={`Call ${siteConfig.phoneDisplay}`}
        >
          <Phone className="h-5 w-5 shrink-0" aria-hidden />
          Call
        </a>
      )}

      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "pointer-events-auto inline-flex h-12 items-center justify-center gap-2",
            "rounded-full bg-[#25D366] px-4 text-white",
            "shadow-lg shadow-emerald-700/35 ring-1 ring-white/20",
            "text-sm font-semibold transition-transform duration-200",
            "active:scale-95 sm:hover:-translate-y-0.5 sm:hover:shadow-xl",
          )}
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
          WhatsApp
        </a>
      )}
    </div>
  );
}
