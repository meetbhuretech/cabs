import { Suspense } from "react";
import { CabsPageClient } from "@/components/cabs";
import { Container, LoadingState } from "@/components/ui";
import { getContentLocations } from "@/lib/content";
import { getPublicCabFleet } from "@/lib/fleet";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Available Cabs",
  description:
    "Compare hatchback, sedan, SUV, MPV, Tempo Traveller and bus options for your JRajCab trip and select a vehicle.",
  path: "/cabs",
});

function CabsFallback() {
  return (
    <div className="bg-brand-bg py-16">
      <Container>
        <LoadingState label="Loading available cabs…" />
      </Container>
    </div>
  );
}

export default function CabsPage() {
  return (
    <main>
      <Suspense fallback={<CabsFallback />}>
        <CabsPageLoader />
      </Suspense>
    </main>
  );
}

async function CabsPageLoader() {
  const [fleet, locations] = await Promise.all([
    getPublicCabFleet(),
    getContentLocations(),
  ]);
  return <CabsPageClient fleet={fleet} locations={locations} />;
}
