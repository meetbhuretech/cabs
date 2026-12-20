import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { getAppUrl } from "@/lib/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: `${siteConfig.name} — Reliable Cab Service`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: "JRajCab",
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "cab booking",
    "taxi Surat",
    "outstation cab",
    "airport transfer",
    "JRajCab",
  ],
  alternates: {
    canonical: getAppUrl(),
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: getAppUrl(),
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Reliable Cab Service`,
    description: siteConfig.description,
    images: [
      {
        url: "/images/taxi-hero.jpg",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} taxi cab service`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Reliable Cab Service`,
    description: siteConfig.description,
    images: ["/images/taxi-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B5ED7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden font-sans">
        {children}
      </body>
    </html>
  );
}
