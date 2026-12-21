import { Suspense } from "react";
import { Container, LoadingState } from "@/components/ui";
import { createPageMetadata } from "@/lib/seo";
import { BookingSuccessClient } from "./BookingSuccessClient";

export const metadata = createPageMetadata({
  title: "Ride Confirmed",
  description:
    "Your JRajCab ride is confirmed. Our agent will call you shortly.",
  path: "/booking/success",
});

export default function BookingSuccessPage() {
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
        <BookingSuccessClient />
      </Suspense>
    </main>
  );
}
