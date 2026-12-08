import Image from "next/image";
import { Check, Headphones, ShieldCheck, Sparkles } from "lucide-react";
import { FleetCruise, Reveal } from "@/components/effects";
import { Badge, Container, SectionHeading } from "@/components/ui";
import { aboutContent } from "@/data/about";
import { siteImages } from "@/data/media";
import { trustItems } from "@/data/trust";

const icons = {
  drivers: ShieldCheck,
  fleet: Sparkles,
  support: Headphones,
} as const;

export function AboutSection() {
  return (
    <section
      id="about"
      className="section-blue-soft scroll-mt-24 overflow-hidden border-b border-brand-primary/15 py-16 sm:py-20 lg:py-24"
    >
      <Container className="relative">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left">
            <SectionHeading
              align="left"
              eyebrow={aboutContent.eyebrow}
              title={aboutContent.title}
              description={aboutContent.description}
            />

            <ul className="mt-7 space-y-3.5">
              {aboutContent.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[15px] text-brand-text"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal variant="right" delay={120} className="space-y-4">
            <div className="relative h-48 overflow-hidden rounded-[1.35rem] sm:h-56">
              <Image
                src={siteImages.fleetSuv.src}
                alt={siteImages.fleetSuv.alt}
                fill
                quality={65}
                className="animate-float object-cover"
                sizes="(max-width: 1024px) 100vw, 480px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/75 via-[#020617]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display text-sm font-semibold text-white sm:text-base">
                  Well-maintained fleet
                </p>
                <p className="mt-0.5 text-xs text-sky-100/80 sm:text-[13px]">
                  Sedans, SUVs &amp; group vehicles ready when you are
                </p>
              </div>
            </div>
            <Badge variant="light">Built on trust</Badge>
            <ul className="grid gap-3.5">
              {trustItems.map((item) => {
                const Icon = icons[item.id as keyof typeof icons] ?? Check;
                return (
                  <li
                    key={item.id}
                    className="card-bold blue-glow-card flex items-start gap-3.5 rounded-2xl border border-brand-primary/20 bg-white/90 p-4 sm:p-5"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-navy text-white shadow-md shadow-brand-primary/20">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-brand-ink">
                        {item.label}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-sm leading-relaxed text-brand-muted">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </Container>
      <div className="relative mt-10 sm:mt-12">
        <FleetCruise tone="sky" />
      </div>
    </section>
  );
}
