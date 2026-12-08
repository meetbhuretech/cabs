import { Container } from "@/components/ui";
import type { PolicyDocument } from "@/types";

type PolicyDocumentViewProps = {
  document: PolicyDocument;
};

export function PolicyDocumentView({ document }: PolicyDocumentViewProps) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <Container size="narrow">
        <p className="text-sm text-brand-muted">
          Last updated: {document.lastUpdated}
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-brand-text sm:text-base">
          {document.intro}
        </p>

        <div className="mt-10 space-y-8">
          {document.sections.map((section) => (
            <article key={section.heading}>
              <h2 className="text-xl font-bold text-brand-navy">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-[15px] leading-relaxed text-brand-muted"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
