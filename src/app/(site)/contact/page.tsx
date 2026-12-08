import { ContactPreview } from "@/components/home";
import { PageCta, PageHero } from "@/components/sections";
import { siteImages } from "@/data/media";
import { pageCopy } from "@/data/pages";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: pageCopy.contact.title,
  description: pageCopy.contact.description,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Contact"
        title={pageCopy.contact.heroTitle}
        description={pageCopy.contact.heroDescription}
        imageSrc={siteImages.bannerCity.src}
        imageAlt={siteImages.bannerCity.alt}
      />
      <ContactPreview showHeading={false} />
      <PageCta title="Prefer to book online?" description="Use the homepage booking form to share your trip details and we will follow up." />
    </main>
  );
}
