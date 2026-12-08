import "server-only";

import type { Prisma, VehicleCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminVehicleDetail,
  AdminVehicleListItem,
  VehicleStatusFilter,
} from "@/lib/vehicles-shared";

export type {
  AdminVehicleDetail,
  AdminVehicleListItem,
  VehicleStatusFilter,
} from "@/lib/vehicles-shared";

export {
  FUEL_TYPE_OPTIONS,
  VEHICLE_CATEGORY_OPTIONS,
  formatFuelType,
  formatVehicleCategory,
  slugifyVehicleName,
} from "@/lib/vehicles-shared";

export async function listAdminVehicles(options?: {
  q?: string;
  category?: VehicleCategory | "all";
  status?: VehicleStatusFilter;
}): Promise<AdminVehicleListItem[]> {
  const q = options?.q?.trim();
  const category = options?.category;
  const status = options?.status ?? "all";

  const where: Prisma.VehicleWhereInput = {};

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { imageLabel: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category && category !== "all") {
    where.category = category;
  }
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;

  const vehicles = await prisma.vehicle.findMany({
    where,
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      seats: true,
      fuel: true,
      pricePerKm: true,
      minFare: true,
      popular: true,
      recommended: true,
      imageUrl: true,
      isActive: true,
      updatedAt: true,
      _count: { select: { bookings: true } },
    },
  });

  return vehicles.map((vehicle) => ({
    id: vehicle.id,
    slug: vehicle.slug,
    name: vehicle.name,
    category: vehicle.category,
    seats: vehicle.seats,
    fuel: vehicle.fuel,
    pricePerKm: Number(vehicle.pricePerKm),
    minFare: Number(vehicle.minFare),
    popular: vehicle.popular,
    recommended: vehicle.recommended,
    imageUrl: vehicle.imageUrl,
    isActive: vehicle.isActive,
    bookingCount: vehicle._count.bookings,
    updatedAt: vehicle.updatedAt,
  }));
}

export async function getAdminVehicleById(
  id: string,
): Promise<AdminVehicleDetail | null> {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      seats: true,
      luggage: true,
      ac: true,
      fuel: true,
      pricePerKm: true,
      minFare: true,
      popular: true,
      recommended: true,
      imageLabel: true,
      imageUrl: true,
      description: true,
      features: true,
      isActive: true,
      _count: { select: { bookings: true } },
    },
  });

  if (!vehicle) return null;

  return {
    id: vehicle.id,
    slug: vehicle.slug,
    name: vehicle.name,
    category: vehicle.category,
    seats: vehicle.seats,
    luggage: vehicle.luggage,
    ac: vehicle.ac,
    fuel: vehicle.fuel,
    pricePerKm: Number(vehicle.pricePerKm),
    minFare: Number(vehicle.minFare),
    popular: vehicle.popular,
    recommended: vehicle.recommended,
    imageLabel: vehicle.imageLabel,
    imageUrl: vehicle.imageUrl,
    description: vehicle.description,
    features: vehicle.features,
    isActive: vehicle.isActive,
    bookingCount: vehicle._count.bookings,
  };
}

export async function isVehicleSlugTaken(
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const existing = await prisma.vehicle.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!existing) return false;
  return excludeId ? existing.id !== excludeId : true;
}
