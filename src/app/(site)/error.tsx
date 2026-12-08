"use client";

import { useEffect } from "react";
import { Button, Container } from "@/components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app-error]", error);
  }, [error]);

  return (
    <main className="bg-brand-bg py-16 sm:py-20">
      <Container size="narrow" className="text-center">
        <p className="text-sm font-semibold tracking-wide text-red-600 uppercase">
          Something went wrong
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
          We could not load this page
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-brand-muted">
          Please try again. If the problem continues, contact our booking desk for
          help.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            className="sm:w-auto"
            onClick={reset}
          >
            Try Again
          </Button>
          <Button href="/" variant="outline" size="lg" fullWidth className="sm:w-auto">
            Go Home
          </Button>
        </div>
      </Container>
    </main>
  );
}
