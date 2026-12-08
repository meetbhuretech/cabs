import "server-only";

import type { LocationType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminLocationDetail,
  AdminLocationListItem,
  LocationStatusFilter,
} from "@/lib/locations-shared";

export type {
  AdminLocationDetail,
  AdminLocationListItem,
  LocationStatusFilter,
} from "@/lib/locations-shared";

export { LOCATION_TYPE_OPTIONS } from "@/lib/locations-shared";

export async function listAdminLocations(options?: {
  q?: string;
  type?: LocationType | "all";
  status?: LocationStatusFilter;
}): Promise<AdminLocationListItem[]> {
  const q = options?.q?.trim();
  const type = options?.type;
  const status = options?.status ?? "all";

  const where: Prisma.LocationWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
    ];
  }
  if (type && type !== "all") where.type = type;
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;

  return prisma.location.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getAdminLocation(
  id: string,
): Promise<AdminLocationDetail | null> {
  return prisma.location.findUnique({ where: { id } });
}
