import { Suspense } from "react";
import { RoutesGrid } from "@/components/sections";
import { Container, LoadingState } from "@/components/ui";

export function PopularRoutes() {
  return (
    <div id="routes" className="scroll-mt-24">
      <Suspense
        fallback={
          <section className="section-blue-soft border-b border-brand-primary/15 py-14">
            <Container>
              <LoadingState label="Loading routes…" />
            </Container>
          </section>
        }
      >
        <RoutesGrid />
      </Suspense>
    </div>
  );
}
