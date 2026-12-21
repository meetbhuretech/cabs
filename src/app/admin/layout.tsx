import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | JRajCab Admin",
  },
  description: "JRajCab administration panel.",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Admin root. Separate from the (site) route group, so none of the public
 * header, footer or floating contact widgets render here.
 */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div
      data-admin-root
      className="min-h-full min-w-0 flex-1 bg-[#F8FAFC] text-[#0F172A]"
    >
      {children}
    </div>
  );
}
