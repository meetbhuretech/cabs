import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Container } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { footerLinks, legalLinks } from "@/data/navigation";
import { services } from "@/data/services";

export function Footer() {
  const serviceLinks = services
    .filter((service) => service.id !== "group")
    .slice(0, 4)
    .map((service) => ({
      label: service.shortTitle,
      href: service.href,
    }));

  return (
    <footer className="mt-auto border-t border-black/30 bg-[#020617] text-white">
      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="text-xl font-extrabold tracking-tight">
              JRaj<span className="text-blue-300">Cab</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {siteConfig.description}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="mb-3 text-[13px] font-semibold tracking-wide text-slate-400 uppercase">
              Quick Links
            </p>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer services">
            <p className="mb-3 text-[13px] font-semibold tracking-wide text-slate-400 uppercase">
              Services
            </p>
            <ul className="space-y-2">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/routes"
                  className="text-sm text-slate-300 transition-colors hover:text-white"
                >
                  Popular Routes
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="mb-3 text-[13px] font-semibold tracking-wide text-slate-400 uppercase">
              Contact
            </p>
            <ul className="space-y-3">
              <li>
                <a
                  href={`tel:${siteConfig.phone}`}
                  className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 text-blue-300" aria-hidden />
                  {siteConfig.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="inline-flex items-start gap-2 text-sm break-all text-slate-300 transition-colors hover:text-white"
                >
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-300"
                    aria-hidden
                  />
                  {siteConfig.email}
                </a>
              </li>
              <li className="text-sm text-slate-300">{siteConfig.address}</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs text-slate-400 sm:text-left">
            © 2026 {siteConfig.name}. All rights reserved.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {legalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs text-slate-400 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
