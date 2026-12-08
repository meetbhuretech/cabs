import "server-only";

import type { VehicleCategory } from "@prisma/client";
import { services } from "@/data/services";
import { prisma } from "@/lib/prisma";
import { VEHICLE_CATEGORY_OPTIONS } from "@/lib/vehicles-shared";

export type AdminFleetCategoryListItem = {
  id: string;
  key: VehicleCategory;
  label: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
};

/** Ensures one FleetCategory row exists per VehicleCategory enum value. */
export async function ensureFleetCategoryDefaults(): Promise<void> {
  const existing = await prisma.fleetCategory.findMany({
    select: { key: true },
  });
  const keys = new Set(existing.map((row) => row.key));
  const missing = VEHICLE_CATEGORY_OPTIONS.filter(
    (option) => !keys.has(option.value),
  );
  if (missing.length === 0) return;

  await prisma.fleetCategory.createMany({
    data: missing.map((option, index) => ({
      key: option.value,
      label: option.label,
      description: "",
      sortOrder: VEHICLE_CATEGORY_OPTIONS.findIndex(
        (item) => item.value === option.value,
      ),
      isActive: true,
    })),
    skipDuplicates: true,
  });
}

export async function listAdminFleetCategories(): Promise<
  AdminFleetCategoryListItem[]
> {
  await ensureFleetCategoryDefaults();
  return prisma.fleetCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
}

export async function getAdminFleetCategory(
  id: string,
): Promise<AdminFleetCategoryListItem | null> {
  return prisma.fleetCategory.findUnique({ where: { id } });
}

/** Seed missing ServiceContent rows from static `services` data. */
export async function ensureServiceContentDefaults(): Promise<void> {
  const slugs = [
    "local",
    "outstation",
    "airport",
    "corporate",
    "wedding",
    "group",
  ] as const;

  const existing = await prisma.serviceContent.findMany({
    select: { slug: true },
  });
  const have = new Set(existing.map((row) => row.slug));

  for (const slug of slugs) {
    if (have.has(slug)) continue;
    const source = services.find((item) => item.id === slug);
    if (!source) continue;
    await prisma.serviceContent.create({
      data: {
        slug,
        title: source.title,
        shortTitle: source.shortTitle,
        description: source.description,
        heroTitle: source.heroTitle,
        heroDescription: source.heroDescription,
        highlights: source.highlights,
        idealFor: source.idealFor,
        inclusions: source.inclusions,
        sortOrder: slugs.indexOf(slug),
        isActive: true,
      },
    });
  }
}
