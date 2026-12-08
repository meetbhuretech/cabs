import type { ReactNode } from "react";
import { CarRideStrip, RouteMotion } from "@/components/effects";
import { Badge, Container, SectionBackdrop } from "@/components/ui";
import { siteImages } from "@/data/media";

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  /** Override default banner image */
  imageSrc?: string;
  imageAlt?: string;
};

export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  imageSrc = siteImages.banner.src,
  imageAlt = siteImages.banner.alt,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-black/20">
      <SectionBackdrop src={imageSrc} alt={imageAlt} overlay="heavy" priority />
      <RouteMotion />
      <Container className="relative py-10 sm:py-14 lg:py-16">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="animate-fade-up">
              <Badge variant="overlay">{eyebrow}</Badge>
            </div>
          )}
          <h1 className="animate-fade-up-delay mt-4 text-[28px] font-extrabold leading-[1.15] tracking-tight text-white sm:text-[40px] lg:text-[46px]">
            {title}
          </h1>
          <p className="animate-fade-up-delay-2 mt-4 max-w-2xl text-[15px] leading-relaxed text-blue-100/90 sm:text-base">
            {description}
          </p>
          {actions && (
            <div className="animate-fade-up-delay-2 mt-7 flex flex-col gap-3 sm:flex-row">
              {actions}
            </div>
          )}
        </div>
      </Container>
      <CarRideStrip tone="navy" />
    </section>
  );
}
