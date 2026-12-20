import type { Metadata } from "next";
import { getAppUrl, getSiteName } from "@/lib/env";
import { siteConfig } from "@/config/site";

type PageSeo = {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  image?: string;
  keywords?: string[];
};

export function absoluteUrl(path = "") {
  const base = getAppUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function createPageMetadata({
  title,
  description,
  path = "",
  noIndex = false,
  image,
  keywords,
}: PageSeo): Metadata {
  const siteName = getSiteName() || siteConfig.name;
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(image || "/images/taxi-hero.jpg");
  const fullTitle = `${title} | ${siteName}`;

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      siteName,
      type: "website",
      url,
      locale: "en_IN",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
