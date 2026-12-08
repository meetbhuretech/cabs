import { PageHero, PolicyDocumentView } from "@/components/sections";
import { termsOfService } from "@/data/policies";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: termsOfService.title,
  description:
    "Terms of Service for using JRajCab website content and cab booking services from Surat.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal"
        title={termsOfService.title}
        description={termsOfService.intro}
      />
      <PolicyDocumentView document={termsOfService} />
    </main>
  );
}
