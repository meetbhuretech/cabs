import { FloatingContact } from "@/components/communication/FloatingContact";
import { Footer, Header } from "@/components/layout";
import { Button, Container } from "@/components/ui";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Page Not Found",
  description: "The page you are looking for could not be found.",
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  // Unmatched URLs render outside the (site) route group, so the public chrome
  // is added here to keep the 404 page identical to before.
  return (
    <>
      <Header />
      <div className="min-w-0 flex-1">
        <main className="bg-brand-bg py-16 sm:py-20">
          <Container size="narrow" className="text-center">
            <p className="text-sm font-semibold tracking-wide text-brand-primary uppercase">
              404
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Page not found
            </h1>
            <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-brand-muted">
              The page you requested does not exist or may have moved. You can
              return home or start a new cab search.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                href="/"
                variant="primary"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                Go to Homepage
              </Button>
              <Button
                href="/#book"
                variant="outline"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                Book a Cab
              </Button>
            </div>
          </Container>
        </main>
      </div>
      <Footer />
      <FloatingContact />
    </>
  );
}
