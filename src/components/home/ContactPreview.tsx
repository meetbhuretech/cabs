"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { ContactActions } from "@/components/communication/ContactActions";
import { Reveal } from "@/components/effects";
import { Button, Container, Input, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { siteImages } from "@/data/media";
import { buildTelUrl } from "@/lib/whatsapp";

export type ContactPreviewInfo = {
  phone: string;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
};

type ContactPreviewProps = {
  showHeading?: boolean;
  contact?: ContactPreviewInfo;
};

export function ContactPreview({
  showHeading = true,
  contact,
}: ContactPreviewProps) {
  const info: ContactPreviewInfo = contact ?? {
    phone: siteConfig.phone,
    phoneDisplay: siteConfig.phoneDisplay,
    email: siteConfig.email,
    address: siteConfig.address,
    hours: siteConfig.hours,
  };
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const telHref = buildTelUrl(info.phone);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice("");
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") || "").trim(),
          phone: String(form.get("phone") || "").trim(),
          email: String(form.get("email") || "").trim() || null,
          message: String(form.get("message") || "").trim(),
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        error?: string;
        data?: { message?: string };
      };

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Unable to submit enquiry.");
      }

      setNotice(
        json.data?.message ||
          "Thank you. Your enquiry has been received. We will contact you shortly.",
      );
      e.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="section-blue-soft scroll-mt-24 overflow-hidden border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20"
    >
      <Container className="relative">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="Get in touch"
              title="Contact JRajCab"
              description="Reach our booking desk for quotes, schedule changes or group travel planning."
            />
          </Reveal>
        )}

        <div
          className={`grid gap-8 lg:grid-cols-2 lg:gap-12 ${showHeading ? "mt-10" : ""}`}
        >
          <Reveal variant="left" className="space-y-4">
            <div className="relative h-44 overflow-hidden rounded-2xl border border-brand-primary/15 sm:h-52">
              <Image
                src={siteImages.fleetSedan.src}
                alt={siteImages.fleetSedan.alt}
                fill
                quality={70}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 480px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/70 to-transparent" />
              <p className="font-display absolute bottom-3 left-3 text-sm font-semibold text-white">
                Your taxi is a call away
              </p>
            </div>
            <ul className="space-y-4">
              <li className="card-bold blue-glow-card flex items-start gap-3.5 rounded-2xl border border-brand-primary/25 bg-white/90 p-4 sm:p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-ink">Phone</p>
                  <a
                    href={telHref || `tel:${info.phone}`}
                    className="mt-1 block text-[15px] text-brand-text transition-colors hover:text-brand-primary"
                  >
                    {info.phoneDisplay}
                  </a>
                </div>
              </li>
              <li className="card-bold blue-glow-card flex items-start gap-3.5 rounded-2xl border border-brand-primary/25 bg-white/90 p-4 sm:p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white">
                  <Mail className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-ink">Email</p>
                  <a
                    href={`mailto:${info.email}`}
                    className="mt-1 block text-[15px] break-all text-brand-text transition-colors hover:text-brand-primary"
                  >
                    {info.email}
                  </a>
                </div>
              </li>
              <li className="card-bold blue-glow-card flex items-start gap-3.5 rounded-2xl border border-brand-primary/25 bg-white/90 p-4 sm:p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white">
                  <MapPin className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-ink">Office</p>
                  <p className="mt-1 text-[15px] text-brand-text">
                    {info.address}
                  </p>
                </div>
              </li>
              <li className="card-bold blue-glow-card flex items-start gap-3.5 rounded-2xl border border-brand-primary/25 bg-white/90 p-4 sm:p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white">
                  <Clock3 className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-ink">Hours</p>
                  <p className="mt-1 text-[15px] text-brand-text">
                    {info.hours}
                  </p>
                </div>
              </li>
            </ul>

            <ContactActions fullWidth />
          </Reveal>

          <Reveal variant="right" delay={100}>
          <form
            onSubmit={handleSubmit}
            className="card-bold blue-glow-card rounded-2xl border border-brand-primary/25 bg-white/95 p-5 sm:p-6"
          >
            <h3 className="text-lg font-bold text-brand-ink">Send a message</h3>
            <p className="mt-1 text-sm text-brand-muted">
              Share a brief enquiry and we will get back to you shortly.
            </p>

            <div className="mt-5 space-y-4">
              <Input
                id="contact-name"
                name="name"
                label="Full Name"
                placeholder="Your name"
                autoComplete="name"
                required
              />
              <Input
                id="contact-phone"
                name="phone"
                type="tel"
                label="Phone Number"
                placeholder="10-digit mobile number"
                autoComplete="tel"
                required
              />
              <Input
                id="contact-email"
                name="email"
                type="email"
                label="Email (optional)"
                placeholder="you@example.com"
                autoComplete="email"
              />
              <div className="min-w-0">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-[13px] font-semibold text-brand-navy"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Route, date or enquiry details"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-brand-text transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-primary focus:shadow-[0_0_0_3px_rgba(11,94,215,0.12)]"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Submit Enquiry"}
              </Button>
              {notice && (
                <p
                  role="status"
                  className="rounded-xl bg-brand-light px-3.5 py-2.5 text-center text-sm font-medium text-brand-secondary"
                >
                  {notice}
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3.5 py-2.5 text-center text-sm font-medium text-red-700"
                >
                  {error}
                </p>
              )}
            </div>
          </form>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
