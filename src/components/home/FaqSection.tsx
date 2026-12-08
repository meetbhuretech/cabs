import { Suspense } from "react";
import { FaqAccordion } from "@/components/sections";
import { Container, LoadingState } from "@/components/ui";
import { getContentFaqs } from "@/lib/content";

export function FaqSection() {
  return (
    <div id="faq" className="scroll-mt-24">
      <Suspense
        fallback={
          <section className="section-blue border-b border-brand-primary/15 py-14">
            <Container size="narrow">
              <LoadingState label="Loading FAQs…" />
            </Container>
          </section>
        }
      >
        <FaqSectionContent />
      </Suspense>
    </div>
  );
}

async function FaqSectionContent() {
  const items = await getContentFaqs();
  return <FaqAccordion items={items} />;
}
