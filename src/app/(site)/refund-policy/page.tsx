import { PageHero, PolicyDocumentView } from "@/components/sections";
import { refundPolicy } from "@/data/policies";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: refundPolicy.title,
  description:
    "Refund and cancellation guidelines for JRajCab local, airport and outstation cab bookings.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal"
        title={refundPolicy.title}
        description={refundPolicy.intro}
      />
      <PolicyDocumentView document={refundPolicy} />
    </main>
  );
}
