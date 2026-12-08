import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Heart,
  MapPinned,
  Plane,
  Users,
} from "lucide-react";
import { FleetCruise, PopFleet, Reveal } from "@/components/effects";
import { Container, SectionHeading } from "@/components/ui";
import { siteImages, taxiGallery } from "@/data/media";
import { getContentServices } from "@/lib/content";
import type { ServiceSlug } from "@/types";

const icons: Record<ServiceSlug, typeof MapPinned> = {
  local: MapPinned,
  outstation: Briefcase,
  airport: Plane,
  corporate: Building2,
  wedding: Heart,
  group: Users,
};

const serviceImages: Record<ServiceSlug, { src: string; alt: string }> = {
  local: siteImages.city,
  outstation: siteImages.highway,
  airport: siteImages.airport,
  corporate: siteImages.fleetSedan,
  wedding: siteImages.fleetSuv,
  group: siteImages.fleetSuv,
};

type ServicesGridProps = {
  showHeading?: boolean;
  excludeGroupDetailLink?: boolean;
};

export async function ServicesGrid({
  showHeading = true,
  excludeGroupDetailLink = false,
}: ServicesGridProps) {
  const services = await getContentServices();

  return (
    <section className="section-blue-mid relative overflow-hidden border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20">
      <PopFleet />
      <Container className="relative">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="What we offer"
              title="Cab services for every occasion"
              description="From everyday city travel to corporate transfers and celebrations, choose the service that matches your journey."
            />
          </Reveal>
        )}

        <Reveal
          as="ul"
          stagger
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 ${showHeading ? "mt-10" : ""}`}
        >
          {services.map((service, index) => {
            const Icon = icons[service.id] ?? MapPinned;
            const photo =
              serviceImages[service.id] ??
              taxiGallery[index % taxiGallery.length];
            const href =
              excludeGroupDetailLink && service.id === "group"
                ? "/contact"
                : service.href;

            return (
              <li key={service.id}>
                <Link
                  href={href}
                  className="card-bold blue-glow-card interactive-press group block h-full overflow-hidden rounded-2xl border border-brand-primary/25 bg-white"
                >
                  <div className="relative h-36 overflow-hidden sm:h-40">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      quality={65}
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/55 to-transparent" />
                    <span className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white shadow-md shadow-brand-primary/25">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-lg font-bold text-brand-ink">
                      {service.shortTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                      {service.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary">
                      Learn more
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </Container>
      <div className="relative mt-10">
        <FleetCruise />
      </div>
    </section>
  );
}
