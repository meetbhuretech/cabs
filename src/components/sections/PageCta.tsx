import { ArrowRight, Phone } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { siteConfig } from "@/config/site";

type PageCtaProps = {
  title?: string;
  description?: string;
};

export function PageCta({
  title = "Need a cab for your next trip?",
  description = "Share your route details or call our desk for quick confirmation across local, airport and outstation journeys.",
}: PageCtaProps) {
  return (
    <section className="border-b border-slate-200/80 bg-brand-bg py-12 sm:py-14">
      <Container>
        <div className="rounded-2xl bg-brand-navy px-6 py-10 text-center sm:px-10 sm:py-12">
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-300">
            {description}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              href={siteConfig.bookingAnchor}
              variant="primary"
              size="lg"
              fullWidth
              className="sm:w-auto"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
            >
              Book Your Ride
            </Button>
            <Button
              href={`tel:${siteConfig.phone}`}
              variant="white"
              size="lg"
              fullWidth
              className="sm:w-auto"
              leftIcon={<Phone className="h-4 w-4" aria-hidden />}
            >
              Call Now
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
