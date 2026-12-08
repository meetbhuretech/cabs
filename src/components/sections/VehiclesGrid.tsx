import Image from "next/image";
import { Users } from "lucide-react";
import { Reveal } from "@/components/effects";
import { Button, Container, SectionHeading } from "@/components/ui";
import { taxiGallery } from "@/data/media";
import { getHomepageVehicles } from "@/lib/fleet";

type VehiclesGridProps = {
  showHeading?: boolean;
};

function VehiclePhoto({
  name,
  imageUrl,
  fallbackIndex = 0,
}: {
  name: string;
  imageUrl?: string | null;
  fallbackIndex?: number;
}) {
  const fallback = taxiGallery[fallbackIndex % taxiGallery.length];
  const src = imageUrl || fallback.src;

  return (
    <div className="relative h-32 overflow-hidden rounded-xl bg-brand-light sm:h-36">
      <Image
        src={src}
        alt={name}
        fill
        quality={70}
        className="object-cover"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      />
    </div>
  );
}

export async function VehiclesGrid({ showHeading = true }: VehiclesGridProps) {
  const items = await getHomepageVehicles();

  return (
    <section className="section-blue overflow-hidden border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20">
      <Container className="relative">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="Our fleet"
              title="Popular vehicles"
              description="Choose from hatchbacks to luxury buses — the right size and comfort level for your passengers and luggage."
            />
          </Reveal>
        )}

        <Reveal
          as="ul"
          stagger
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 ${showHeading ? "mt-10" : ""}`}
        >
          {items.map((vehicle, index) => (
            <li
              key={vehicle.id}
              className="card-bold blue-glow-card flex flex-col rounded-2xl border border-brand-primary/25 bg-white/95 p-5"
            >
              <VehiclePhoto
                name={vehicle.name}
                imageUrl={vehicle.imageUrl}
                fallbackIndex={index}
              />
              <h3 className="mt-4 text-[16px] font-bold text-brand-ink">
                {vehicle.name}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-muted">
                <Users className="h-3.5 w-3.5 text-brand-primary" aria-hidden />
                {vehicle.capacity}
              </p>
              {vehicle.luggage && (
                <p className="mt-1 text-sm text-brand-muted">{vehicle.luggage}</p>
              )}
              <p className="mt-2 text-sm font-medium text-brand-text">
                {vehicle.bestFor}
              </p>
              <Button
                href="/cabs"
                variant="outline"
                size="sm"
                fullWidth
                className="mt-4"
              >
                Book this cab
              </Button>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
