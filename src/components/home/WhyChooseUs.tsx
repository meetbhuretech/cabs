import { BadgeCheck, Headphones, IndianRupee, Shield } from "lucide-react";
import { Reveal } from "@/components/effects";
import { Container, SectionBackdrop, SectionHeading } from "@/components/ui";
import { siteImages } from "@/data/media";
import { whyChooseItems } from "@/data/whyChoose";

const icons = {
  safe: Shield,
  verified: BadgeCheck,
  pricing: IndianRupee,
  support: Headphones,
} as const;

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="relative scroll-mt-24 overflow-hidden border-b border-brand-primary/20 py-16 sm:py-20 lg:py-24"
    >
      <SectionBackdrop
        src={siteImages.highway.src}
        alt={siteImages.highway.alt}
        overlay="heavy"
        kenBurns
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.28),transparent_55%),linear-gradient(120deg,rgba(11,31,58,0.5),rgba(11,94,215,0.3))]"
        aria-hidden
      />
      <Container className="relative">
        <Reveal>
          <SectionHeading
            tone="dark"
            eyebrow="Our promise"
            title="Why choose JRajCab"
            description="Practical reasons travellers and businesses continue to book with us for local and long-distance journeys."
          />
        </Reveal>

        <Reveal
          as="ul"
          stagger
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
        >
          {whyChooseItems.map((item) => {
            const Icon = icons[item.id as keyof typeof icons] ?? Shield;
            return (
              <li
                key={item.id}
                className="card-bold group rounded-2xl border border-white/12 bg-white/10 p-5 text-center backdrop-blur-md transition-colors duration-300 hover:border-sky-300/30 hover:bg-white/15 sm:text-left"
              >
                <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-brand-primary text-white shadow-lg shadow-brand-primary/30 transition-transform duration-300 group-hover:scale-105 sm:mx-0">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="font-display mt-4 text-[15px] font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-blue-100/80">
                  {item.description}
                </p>
              </li>
            );
          })}
        </Reveal>
      </Container>
    </section>
  );
}
