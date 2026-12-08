import { ArrowRight, Phone } from "lucide-react";
import { ContactActions } from "@/components/communication/ContactActions";
import { CarRideStrip, Reveal } from "@/components/effects";
import { Button, Container, SectionBackdrop } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { siteImages } from "@/data/media";
import { buildTelUrl } from "@/lib/whatsapp";

export function CtaSection() {
  return (
    <section
      id="cta"
      className="relative scroll-mt-24 overflow-hidden border-b border-brand-primary/30 py-16 sm:py-20 lg:py-24"
    >
      <SectionBackdrop
        src={siteImages.cta.src}
        alt={siteImages.cta.alt}
        overlay="heavy"
        kenBurns
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,94,215,0.4),transparent_60%),linear-gradient(180deg,rgba(2,6,23,0.45),rgba(11,94,215,0.25))]"
        aria-hidden
      />
      <div
        className="animate-glow pointer-events-none absolute -top-16 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-sky-400/40 blur-3xl sm:h-64 sm:w-64"
        aria-hidden
      />
      <div
        className="aurora-blob-slow pointer-events-none absolute bottom-0 right-[10%] h-40 w-40 rounded-full bg-brand-primary/35 blur-3xl"
        aria-hidden
      />
      <Container className="relative">
        <Reveal variant="scale" className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-[13px] font-semibold tracking-wide text-sky-300 uppercase">
            Ready when you are
          </p>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
            Ready for a smoother journey?
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-200 sm:text-base">
            Share your trip details now or call our desk for quick confirmation.
            Local, airport and outstation cabs are available around the clock.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              href={siteConfig.bookingAnchor}
              variant="primary"
              size="lg"
              fullWidth
              className="btn-glow sm:w-auto"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
            >
              Book Your Ride
            </Button>
            <Button
              href={buildTelUrl(siteConfig.phone) || `tel:${siteConfig.phone}`}
              variant="white"
              size="lg"
              fullWidth
              className="sm:w-auto"
              leftIcon={<Phone className="h-4 w-4" aria-hidden />}
            >
              Call Now
            </Button>
          </div>
          <div className="mt-3 flex justify-center">
            <ContactActions showCall={false} />
          </div>
        </Reveal>
      </Container>
      <div className="relative mt-10 sm:mt-12">
        <CarRideStrip tone="navy" />
      </div>
    </section>
  );
}
