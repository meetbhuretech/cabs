import Image from "next/image";
import { ArrowRight, Clock3, Route } from "lucide-react";
import { CurveDrive, Reveal, ZigZagCars } from "@/components/effects";
import { Button, Container, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { taxiGallery } from "@/data/media";
import { getContentPopularRoutes } from "@/lib/content";

type RoutesGridProps = {
  showHeading?: boolean;
};

export async function RoutesGrid({ showHeading = true }: RoutesGridProps) {
  const popularRoutes = await getContentPopularRoutes();

  return (
    <section className="section-blue-soft overflow-hidden border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20">
      <Container className="relative">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="Popular corridors"
              title="Popular routes from Surat"
              description="Frequently booked outstation corridors with clear distance and travel-time guidance for planning your trip."
            />
          </Reveal>
        )}

        <Reveal
          as="ul"
          stagger
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 ${showHeading ? "mt-10" : ""}`}
        >
          {popularRoutes.map((route, index) => {
            const photo = taxiGallery[index % taxiGallery.length];
            return (
              <li
                key={route.id}
                className="card-bold blue-glow-card overflow-hidden rounded-2xl border border-brand-primary/25 bg-white"
              >
                <div className="relative h-36 overflow-hidden sm:h-40">
                  <Image
                    src={photo.src}
                    alt={`${route.from} to ${route.to} taxi`}
                    fill
                    quality={65}
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/65 to-transparent" />
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-sm">
                    <Route className="h-3.5 w-3.5" aria-hidden />
                    Outstation taxi
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-brand-ink">
                    {route.from}{" "}
                    <span className="font-semibold text-brand-primary">→</span>{" "}
                    {route.to}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-muted">
                    <span>{route.distance}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden />
                      {route.duration}
                    </span>
                  </div>
                  {route.notes && (
                    <p className="mt-2 text-sm text-brand-text">{route.notes}</p>
                  )}
                  <Button
                    href={siteConfig.bookingAnchor}
                    variant="ghost"
                    size="sm"
                    className="mt-4 px-0 text-brand-primary hover:bg-transparent hover:text-brand-secondary"
                    rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
                  >
                    Book this route
                  </Button>
                </div>
              </li>
            );
          })}
        </Reveal>
      </Container>
      <div className="relative mt-8 space-y-2 sm:mt-10">
        <CurveDrive tone="light" />
        <ZigZagCars />
      </div>
    </section>
  );
}
