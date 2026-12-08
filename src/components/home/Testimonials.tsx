import Image from "next/image";
import { Suspense } from "react";
import { Star } from "lucide-react";
import { FleetCruise, Reveal } from "@/components/effects";
import { Container, LoadingState, SectionHeading } from "@/components/ui";
import { siteImages } from "@/data/media";
import { getContentTestimonials } from "@/lib/content";

export function Testimonials() {
  return (
    <Suspense
      fallback={
        <section className="section-blue border-b border-brand-primary/15 py-14">
          <Container>
            <LoadingState label="Loading testimonials…" />
          </Container>
        </section>
      }
    >
      <TestimonialsContent />
    </Suspense>
  );
}

async function TestimonialsContent() {
  const items = await getContentTestimonials();

  return (
    <section
      id="testimonials"
      className="section-blue-bright relative scroll-mt-24 overflow-hidden border-b border-brand-primary/15 py-16 sm:py-20 lg:py-24"
    >
      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Traveller stories"
            title="What our customers say"
            description="Real feedback from riders who booked local, airport and outstation trips with JRajCab."
          />
        </Reveal>

        <Reveal className="mt-10 overflow-hidden rounded-2xl border border-brand-primary/15">
          <div className="relative h-40 sm:h-52">
            <Image
              src={siteImages.highway.src}
              alt={siteImages.highway.alt}
              fill
              quality={70}
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#020617]/75 via-[#020617]/35 to-transparent" />
            <p className="font-display absolute bottom-4 left-4 max-w-sm text-lg font-bold text-white sm:bottom-5 sm:left-5 sm:text-xl">
              Trusted taxi rides, trip after trip
            </p>
          </div>
        </Reveal>

        <Reveal as="ul" stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:gap-5">
          {items.map((item) => (
            <li
              key={item.id}
              className="card-bold blue-glow-card rounded-2xl border border-brand-primary/25 bg-white/95 p-5 backdrop-blur-sm sm:p-6"
            >
              <div
                className="flex items-center gap-1"
                aria-label={`${item.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className={`h-4 w-4 ${
                      index < item.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                    aria-hidden
                  />
                ))}
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-brand-text">
                “{item.quote}”
              </p>
              <div className="mt-5 border-t border-brand-primary/15 pt-4">
                <p className="font-display font-semibold text-brand-ink">
                  {item.name}
                </p>
                <p className="text-sm text-brand-muted">{item.location}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </Container>
      <div className="relative mt-10">
        <FleetCruise tone="sky" />
      </div>
    </section>
  );
}
