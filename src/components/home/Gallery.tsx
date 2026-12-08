import Image from "next/image";
import { Suspense } from "react";
import { Reveal } from "@/components/effects";
import { Container, LoadingState, SectionHeading } from "@/components/ui";
import { getContentGallery } from "@/lib/content";
import { cn } from "@/lib/utils";

const aspectClasses = {
  square: "aspect-square",
  wide: "aspect-[4/3] sm:aspect-[16/10]",
  tall: "aspect-[3/4]",
} as const;

export function Gallery() {
  return (
    <Suspense
      fallback={
        <section className="section-blue-mid border-b border-brand-primary/15 py-14">
          <Container>
            <LoadingState label="Loading gallery…" />
          </Container>
        </section>
      }
    >
      <GalleryContent />
    </Suspense>
  );
}

async function GalleryContent() {
  const items = await getContentGallery();

  return (
    <section
      id="gallery"
      className="section-blue-mid scroll-mt-24 overflow-hidden border-b border-brand-primary/15 py-16 sm:py-20 lg:py-24"
    >
      <Container className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Visual snapshot"
            title="Fleet & journey gallery"
            description="A look at the rides and routes that shape everyday travel with JRajCab."
          />
        </Reveal>

        <Reveal
          as="ul"
          stagger
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5"
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "card-bold blue-glow-card group overflow-hidden rounded-2xl border border-brand-primary/25 bg-white",
                index === 0 && "col-span-2 lg:col-span-1",
                index === 4 && "hidden sm:block",
              )}
            >
              <div className={cn("relative", aspectClasses[item.aspect])}>
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.label}
                    fill
                    quality={65}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 360px"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/85 via-[#020617]/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-3 text-xs font-medium text-white sm:p-4 sm:text-[13px]">
                  {item.label}
                </span>
              </div>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
