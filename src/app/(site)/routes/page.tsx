import { PageCta, PageHero, RoutesGrid, VehiclesGrid } from "@/components/sections";
import { siteImages } from "@/data/media";
import { pageCopy } from "@/data/pages";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: pageCopy.routes.title,
  description: pageCopy.routes.description,
  path: "/routes",
});

export default function RoutesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Routes"
        title={pageCopy.routes.heroTitle}
        description={pageCopy.routes.heroDescription}
        imageSrc={siteImages.banner.src}
        imageAlt={siteImages.banner.alt}
      />
      <RoutesGrid showHeading={false} />
      <VehiclesGrid
        showHeading
      />
      <PageCta title="Planning a custom route from Surat?" />
    </main>
  );
}
