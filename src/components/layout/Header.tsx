"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Phone, X } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { navLinks } from "@/data/navigation";
import { buildTelUrl } from "@/lib/whatsapp";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-navy/15 bg-white/95 shadow-[0_8px_30px_rgba(11,31,58,0.08)] backdrop-blur-md">
      <div className="h-1 w-full surface-blue-band" />
      <Container className="flex h-[68px] items-center justify-between gap-4">
        <Link
          href="/"
          className="font-display flex shrink-0 items-center gap-2 text-[1.4rem] font-extrabold tracking-tight text-brand-ink sm:text-[1.45rem]"
        >
          <Image
            src="/images/jrajcab-mark.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg"
          />
          <span>
            JRaj<span className="text-brand-primary">Cab</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[15px] font-medium text-brand-text/80 transition-colors hover:text-brand-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button
            href={buildTelUrl(siteConfig.phone) || `tel:${siteConfig.phone}`}
            variant="outline"
            size="md"
            leftIcon={<Phone className="h-4 w-4 text-brand-primary" aria-hidden />}
          >
            Call Now
          </Button>
          <Button href={siteConfig.bookingAnchor} variant="primary" size="md">
            Book Now
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-brand-navy transition-colors hover:bg-brand-light lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
