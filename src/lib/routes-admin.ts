import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminRouteDetail,
  AdminRouteListItem,
  RouteStatusFilter,
} from "@/lib/routes-shared";

export type {
  AdminRouteDetail,
  AdminRouteListItem,
  RouteStatusFilter,
} from "@/lib/routes-shared";

export { suggestRouteSlug } from "@/lib/routes-shared";

function mapRouteListItem(row: {
  id: string;
  slug: string;
  fromCity: string;
  toCity: string;
  distanceKm: { toString(): string } | number;
  durationText: string;
  estimatedToll: { toString(): string } | number;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt: Date;
}): AdminRouteListItem {
  return {
    id: row.id,
    slug: row.slug,
    fromCity: row.fromCity,
    toCity: row.toCity,
    distanceKm: Number(row.distanceKm),
    durationText: row.durationText,
    estimatedToll: Number(row.estimatedToll),
    isPopular: row.isPopular,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    updatedAt: row.updatedAt,
  };
}

export async function listAdminRoutes(options?: {
  q?: string;
  status?: RouteStatusFilter;
  popular?: "all" | "yes" | "no";
}): Promise<AdminRouteListItem[]> {
  const q = options?.q?.trim();
  const status = options?.status ?? "all";
  const popular = options?.popular ?? "all";

  const where: Prisma.RouteWhereInput = {};
  if (q) {
    where.OR = [
      { fromCity: { contains: q, mode: "insensitive" } },
      { toCity: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;
  if (popular === "yes") where.isPopular = true;
  if (popular === "no") where.isPopular = false;

  const rows = await prisma.route.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { fromCity: "asc" }],
    select: {
      id: true,
      slug: true,
      fromCity: true,
      toCity: true,
      distanceKm: true,
      durationText: true,
      estimatedToll: true,
      isPopular: true,
      isActive: true,
      sortOrder: true,
      updatedAt: true,
    },
  });

  return rows.map(mapRouteListItem);
}

export async function getAdminRoute(id: string): Promise<AdminRouteDetail | null> {
  const row = await prisma.route.findUnique({ where: { id } });
  if (!row) return null;
  return {
    ...mapRouteListItem(row),
    notes: row.notes,
  };
}

export async function isRouteSlugTaken(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const existing = await prisma.route.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!existing) return false;
  if (excludeId && existing.id === excludeId) return false;
  return true;
}
