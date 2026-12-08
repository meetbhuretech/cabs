import { Suspense } from "react";
import { VehiclesGrid } from "@/components/sections";
import { Container, LoadingState } from "@/components/ui";

export function PopularVehicles() {
  return (
    <div id="vehicles" className="scroll-mt-24">
      <Suspense
        fallback={
          <section className="section-blue border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20">
            <Container>
              <LoadingState label="Loading vehicles…" />
            </Container>
          </section>
        }
      >
        <VehiclesGrid />
      </Suspense>
    </div>
  );
}
