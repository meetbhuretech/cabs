import {
  PageCta,
  PageHero,
  ServicesGrid,
  VehiclesGrid,
} from "@/components/sections";
import { siteImages } from "@/data/media";
import { pageCopy } from "@/data/pages";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: pageCopy.services.title,
  description: pageCopy.services.description,
  path: "/services",
});

export default function ServicesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Services"
        title={pageCopy.services.heroTitle}
        description={pageCopy.services.heroDescription}
        imageSrc={siteImages.bannerFleet.src}
        imageAlt={siteImages.bannerFleet.alt}
      />
      <ServicesGrid showHeading={false} />
      <VehiclesGrid />
      <PageCta title="Tell us which service you need" />
    </main>
  );
}
