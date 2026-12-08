import { Suspense } from "react";
import { FaqAccordion, PageCta, PageHero } from "@/components/sections";
import { Container, LoadingState } from "@/components/ui";
import { siteImages } from "@/data/media";
import { pageCopy } from "@/data/pages";
import { getContentFaqs } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: pageCopy.faq.title,
  description: pageCopy.faq.description,
  path: "/faq",
});

export default function FaqPage() {
  return (
    <main>
      <PageHero
        eyebrow="Help centre"
        title={pageCopy.faq.heroTitle}
        description={pageCopy.faq.heroDescription}
        imageSrc={siteImages.bannerAirport.src}
        imageAlt={siteImages.bannerAirport.alt}
      />
      <Suspense
        fallback={
          <section className="bg-white py-14">
            <Container size="narrow">
              <LoadingState label="Loading FAQs…" />
            </Container>
          </section>
        }
      >
        <FaqPageContent />
      </Suspense>
      <PageCta title="Still have a question?" />
    </main>
  );
}

async function FaqPageContent() {
  const items = await getContentFaqs();
  return <FaqAccordion items={items} showHeading={false} />;
}
