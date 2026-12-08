import type { MetadataRoute } from "next";
import { serviceDetailSlugs } from "@/data/services";
import { getAppUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/how-it-works",
    "/services",
    "/routes",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/cabs",
  ];

  const serviceRoutes = serviceDetailSlugs.map((slug) => `/services/${slug}`);

  return [...staticRoutes, ...serviceRoutes].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: now,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : path.startsWith("/services") ? 0.8 : 0.7,
  }));
}
