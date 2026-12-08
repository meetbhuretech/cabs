import Image from "next/image";
import { PopFleet, Reveal, ZigZagCars } from "@/components/effects";
import { Container, SectionHeading } from "@/components/ui";
import { taxiGallery } from "@/data/media";

const labels = [
  "City sedan taxi",
  "Family SUV cab",
  "Airport transfer",
  "Highway outstation",
  "Night rides",
  "Ready for pickup",
] as const;

export function TaxiShowcase() {
  return (
    <section className="section-blue-bright relative scroll-mt-24 overflow-hidden border-b border-brand-primary/15 py-16 sm:py-20 lg:py-24">
      <PopFleet />
      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Our taxis"
            title="Taxi fleet you’ll recognise on the road"
            description="From city sedans to roomy SUVs — clean, comfortable cabs for every kind of trip."
          />
        </Reveal>

        <Reveal
          as="ul"
          stagger
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5"
        >
          {taxiGallery.map((taxi, index) => (
            <li
              key={taxi.src}
              className="blue-glow-card group relative overflow-hidden rounded-2xl border border-brand-primary/25 bg-white shadow-[0_18px_40px_-24px_rgba(11,94,215,0.45)]"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={taxi.src}
                  alt={taxi.alt}
                  fill
                  quality={70}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 360px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/80 via-[#020617]/15 to-transparent" />
                <p className="font-display absolute inset-x-0 bottom-0 p-3 text-sm font-semibold text-white sm:p-4">
                  {labels[index] ?? taxi.alt}
                </p>
              </div>
            </li>
          ))}
        </Reveal>
      </Container>
      <div className="relative mt-8 sm:mt-10">
        <ZigZagCars />
      </div>
    </section>
  );
}
