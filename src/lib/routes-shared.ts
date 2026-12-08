import { slugify } from "@/lib/slug";

export type RouteStatusFilter = "all" | "active" | "inactive";

export type AdminRouteListItem = {
  id: string;
  slug: string;
  fromCity: string;
  toCity: string;
  distanceKm: number;
  durationText: string;
  estimatedToll: number;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt: Date;
};

export type AdminRouteDetail = AdminRouteListItem & {
  notes: string | null;
};

export function suggestRouteSlug(fromCity: string, toCity: string): string {
  return slugify(`${fromCity}-${toCity}`);
}
