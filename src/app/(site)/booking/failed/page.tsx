import { Suspense } from "react";
import { Container, LoadingState } from "@/components/ui";
import { createPageMetadata } from "@/lib/seo";
import { BookingFailedClient } from "./BookingFailedClient";

export const metadata = createPageMetadata({
  title: "Payment Failed",
  description: "Your JRajCab payment was not completed. You can retry securely.",
  path: "/booking/failed",
});

export default function BookingFailedPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="bg-brand-bg py-16">
            <Container>
              <LoadingState label="Loading booking details…" />
            </Container>
          </div>
        }
      >
        <BookingFailedClient />
      </Suspense>
    </main>
  );
}
