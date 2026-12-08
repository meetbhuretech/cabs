import { PageHero, PolicyDocumentView } from "@/components/sections";
import { privacyPolicy } from "@/data/policies";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: privacyPolicy.title,
  description:
    "Read how JRajCab collects, uses and protects personal information shared during cab enquiries and bookings.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal"
        title={privacyPolicy.title}
        description={privacyPolicy.intro}
      />
      <PolicyDocumentView document={privacyPolicy} />
    </main>
  );
}
