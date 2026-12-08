import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/booking/success", "/booking/failed"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
