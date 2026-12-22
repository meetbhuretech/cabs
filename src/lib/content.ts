import { faqs } from "@/data/faqs";
import { galleryItems } from "@/data/gallery";
import { defaultLocations } from "@/data/locations";
import { popularRoutes } from "@/data/routes";
import { services } from "@/data/services";
import { testimonials } from "@/data/testimonials";
import { siteConfig } from "@/config/site";
import {
  getBusinessAddress,
  getBusinessEmail,
  getSiteName,
} from "@/lib/env";
import { logDbFallback } from "@/lib/db-fallback";
import { toBookingLocation } from "@/lib/locations-shared";
import { prisma } from "@/lib/prisma";
import { getBusinessPhone, getWhatsAppNumber } from "@/lib/whatsapp";
import type {
  BookingLocation,
  FaqItem,
  GalleryItem,
  RouteItem,
  ServiceItem,
  ServiceSlug,
} from "@/types";

export type ContentSiteSettings = {
  businessPhone: string;
  whatsappNumber: string;
  businessEmail: string;
  businessAddress: string;
  siteName: string;
  tagline: string;
  hours: string;
};

const SETTING_KEYS = [
  "businessPhone",
  "whatsappNumber",
  "businessEmail",
  "businessAddress",
  "siteName",
  "tagline",
  "hours",
] as const;

function defaultSiteSettings(): ContentSiteSettings {
  return {
    businessPhone: getBusinessPhone() || siteConfig.phone,
    whatsappNumber: getWhatsAppNumber() || siteConfig.whatsappNumber,
    businessEmail: getBusinessEmail(),
    businessAddress: getBusinessAddress(),
    siteName: getSiteName() || siteConfig.name,
    tagline: siteConfig.tagline,
    hours: siteConfig.hours,
  };
}

function mapGalleryAspect(
  aspect: "SQUARE" | "WIDE" | "TALL",
): GalleryItem["aspect"] {
  switch (aspect) {
    case "WIDE":
      return "wide";
    case "TALL":
      return "tall";
    default:
      return "square";
  }
}

export async function getContentFaqs(): Promise<FaqItem[]> {
  try {
    const rows = await prisma.faq.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length === 0) return faqs;
    return rows.map((row) => ({
      id: row.id,
      category: row.category,
      question: row.question,
      answer: row.answer,
    }));
  } catch (error) {
    logDbFallback("content/faqs", error);
    return faqs;
  }
}

export async function getContentTestimonials(): Promise<
  typeof testimonials
> {
  try {
    const rows = await prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length === 0) return testimonials;
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      location: row.location,
      rating: row.rating,
      quote: row.quote,
    }));
  } catch (error) {
    logDbFallback("content/testimonials", error);
    return testimonials;
  }
}

export async function getContentGallery(): Promise<GalleryItem[]> {
  try {
    const rows = await prisma.galleryItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length === 0) return galleryItems;
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      aspect: mapGalleryAspect(row.aspect),
      image: row.imageUrl,
    }));
  } catch (error) {
    logDbFallback("content/gallery", error);
    return galleryItems;
  }
}

export async function getContentServices(): Promise<ServiceItem[]> {
  try {
    const rows = await prisma.serviceContent.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
    if (rows.length === 0) return services;
    return rows.map((row) => ({
      id: row.slug as ServiceSlug,
      title: row.title,
      shortTitle: row.shortTitle,
      description: row.description,
      href:
        row.slug === "group"
          ? "/services"
          : `/services/${row.slug}`,
      heroTitle: row.heroTitle,
      heroDescription: row.heroDescription,
      highlights: row.highlights,
      idealFor: row.idealFor,
      inclusions: row.inclusions,
    }));
  } catch (error) {
    logDbFallback("content/services", error);
    return services;
  }
}

function mapRouteRow(row: {
  slug: string;
  fromCity: string;
  toCity: string;
  distanceKm: { toString(): string } | number;
  durationText: string;
  notes: string | null;
}): RouteItem {
  return {
    id: row.slug,
    from: row.fromCity,
    to: row.toCity,
    distance: `${Number(row.distanceKm)} km`,
    duration: row.durationText,
    notes: row.notes ?? undefined,
  };
}

export async function getContentPopularRoutes(): Promise<RouteItem[]> {
  try {
    const popular = await prisma.route.findMany({
      where: { isActive: true, isPopular: true },
      orderBy: [{ sortOrder: "asc" }, { fromCity: "asc" }],
      take: 12,
    });
    if (popular.length > 0) return popular.map(mapRouteRow);

    const anyActive = await prisma.route.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { fromCity: "asc" }],
      take: 12,
    });
    if (anyActive.length === 0) return popularRoutes;
    return anyActive.map(mapRouteRow);
  } catch (error) {
    logDbFallback("content/routes", error);
    return popularRoutes;
  }
}

export async function getContentServiceBySlug(
  slug: string,
): Promise<ServiceItem | null> {
  const all = await getContentServices();
  return all.find((service) => service.id === slug) ?? null;
}

export async function getContentSettings(): Promise<ContentSiteSettings> {
  const defaults = defaultSiteSettings();

  try {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: [...SETTING_KEYS] } },
    });
    if (rows.length === 0) return defaults;

    const map = new Map(rows.map((row) => [row.key, row.value]));
    return {
      businessPhone: map.get("businessPhone") ?? defaults.businessPhone,
      whatsappNumber: map.get("whatsappNumber") ?? defaults.whatsappNumber,
      businessEmail: map.get("businessEmail") ?? defaults.businessEmail,
      businessAddress: map.get("businessAddress") ?? defaults.businessAddress,
      siteName: map.get("siteName") ?? defaults.siteName,
      tagline: map.get("tagline") ?? defaults.tagline,
      hours: map.get("hours") ?? defaults.hours,
    };
  } catch (error) {
    logDbFallback("content/settings", error);
    return defaults;
  }
}

function placeKey(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Cities used by active routes that have no matching Location entry.
 * This is what makes a new route show up in the From / To lists on its own:
 * nothing is copied into the Location table, so editing, deactivating or
 * deleting a route updates the lists immediately.
 */
async function getRouteCityLocations(
  existing: BookingLocation[],
): Promise<BookingLocation[]> {
  try {
    const routes = await prisma.route.findMany({
      where: { isActive: true },
      select: { fromCity: true, toCity: true },
      orderBy: [{ sortOrder: "asc" }, { fromCity: "asc" }],
    });

    const known = new Set(existing.map((location) => placeKey(location.name)));
    const added: BookingLocation[] = [];

    for (const route of routes) {
      for (const raw of [route.fromCity, route.toCity]) {
        const name = raw.trim().replace(/\s+/g, " ");
        const key = placeKey(name);
        if (!key || known.has(key)) continue;
        known.add(key);
        added.push({
          id: `route-city-${key.replace(/[^a-z0-9]+/g, "-")}`,
          name,
          description: `${name} · available on our routes`,
          tag: "City",
          type: "CITY",
          city: name,
          state: "",
          // Shown in the default dropdown so new route cities are discoverable.
          isPopular: true,
        });
      }
    }
    return added;
  } catch (error) {
    // Routes are a bonus source; never lose the base list because of them.
    logDbFallback("content/route-locations", error);
    return [];
  }
}

/**
 * Active pickup / destination places for booking autocomplete: curated
 * Locations plus the cities of every active Route.
 */
export async function getContentLocations(): Promise<BookingLocation[]> {
  let base: BookingLocation[];
  try {
    const rows = await prisma.location.findMany({
      where: { isActive: true },
      orderBy: [
        { isPopular: "desc" },
        { sortOrder: "asc" },
        { name: "asc" },
      ],
    });
    base = rows.length === 0 ? defaultLocations : rows.map(toBookingLocation);
  } catch (error) {
    logDbFallback("content/locations", error);
    base = defaultLocations;
  }

  const fromRoutes = await getRouteCityLocations(base);
  return [...base, ...fromRoutes];
}
