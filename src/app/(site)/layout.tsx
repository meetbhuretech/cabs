import type { ReactNode } from "react";
import { FloatingContact } from "@/components/communication/FloatingContact";
import { TaxiLoader } from "@/components/effects";
import { Footer, Header } from "@/components/layout";

/**
 * Public website chrome. The admin panel lives outside this route group so the
 * public header, footer and floating contact widgets never render inside /admin.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TaxiLoader />
      <Header />
      <div className="min-w-0 flex-1">{children}</div>
      <Footer />
      <FloatingContact />
    </>
  );
}
