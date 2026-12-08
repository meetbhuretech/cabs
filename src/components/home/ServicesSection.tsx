import { Suspense } from "react";
import { ServicesGrid } from "@/components/sections";
import { Container, LoadingState } from "@/components/ui";

export function ServicesSection() {
  return (
    <div id="services" className="scroll-mt-24">
      <Suspense
        fallback={
          <section className="section-blue-mid border-b border-brand-primary/15 py-14">
            <Container>
              <LoadingState label="Loading services…" />
            </Container>
          </section>
        }
      >
        <ServicesGrid />
      </Suspense>
    </div>
  );
}
