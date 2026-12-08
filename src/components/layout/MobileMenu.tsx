"use client";

import { ContactActions } from "@/components/communication/ContactActions";
import { Button } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { navLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  return (
    <div
      className={cn(
        "overflow-hidden border-t border-brand-navy/10 bg-white transition-[max-height,opacity] duration-300 ease-out lg:hidden",
        open ? "max-h-[640px] opacity-100" : "max-h-0 opacity-0",
      )}
      aria-hidden={!open}
    >
      <nav
        className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6"
        aria-label="Mobile"
      >
        {navLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="rounded-xl px-3 py-3.5 text-[15px] font-medium text-brand-text transition-colors active:bg-brand-light hover:bg-brand-light hover:text-brand-primary"
            onClick={onClose}
          >
            {link.label}
          </a>
        ))}
        <div className="mt-2 flex flex-col gap-2 border-t border-brand-navy/10 pt-3 pb-1">
          <ContactActions fullWidth />
          <Button
            href={siteConfig.bookingAnchor}
            variant="secondary"
            size="lg"
            fullWidth
            onClick={onClose}
          >
            Book Now
          </Button>
        </div>
      </nav>
    </div>
  );
}
