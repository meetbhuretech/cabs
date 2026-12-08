import { PageCta, PageHero, FeatureGrid } from "@/components/sections";
import { howItWorksSteps } from "@/data/howItWorks";
import { siteImages } from "@/data/media";
import { pageCopy } from "@/data/pages";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: pageCopy.howItWorks.title,
  description: pageCopy.howItWorks.description,
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <main>
      <PageHero
        eyebrow="Simple process"
        title={pageCopy.howItWorks.heroTitle}
        description={pageCopy.howItWorks.heroDescription}
        imageSrc={siteImages.heroClassic.src}
        imageAlt={siteImages.heroClassic.alt}
      />

      <FeatureGrid
        eyebrow="Five clear steps"
        title="How booking with JRajCab works"
        description={pageCopy.howItWorks.description}
        columns={5}
        tone="muted"
        items={howItWorksSteps.map((step) => ({
          id: step.id,
          title: `${step.step}. ${step.title}`,
          description: step.description,
        }))}
      />

      <PageCta title="Ready to start your booking?" />
    </main>
  );
}
