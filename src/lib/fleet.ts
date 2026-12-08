import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { vehicles as defaultHomepageVehicles, cabFleet } from "@/data/vehicles";
import { logDbFallback } from "@/lib/db-fallback";
import { prisma } from "@/lib/prisma";
import {
  formatFuelType,
  formatVehicleCategory,
} from "@/lib/vehicles-shared";
import type { CabVehicle, VehicleItem } from "@/types";

export const VEHICLES_CACHE_TAG = "vehicles";

export type HomepageVehicle = VehicleItem & { imageUrl?: string | null };

function mapDbVehicle(vehicle: {
  id: string;
  slug: string;
  name: string;
  category: Parameters<typeof formatVehicleCategory>[0];
  seats: number;
  luggage: string;
  ac: boolean;
  fuel: Parameters<typeof formatFuelType>[0];
  pricePerKm: { toString(): string } | number;
  minFare: { toString(): string } | number;
  popular: boolean;
  recommended: boolean;
  imageLabel: string;
  imageUrl: string | null;
  description: string;
  features: string[];
}): CabVehicle {
  return {
    id: vehicle.slug || vehicle.id,
    dbId: vehicle.id,
    name: vehicle.name,
    category: formatVehicleCategory(vehicle.category) as CabVehicle["category"],
    seats: vehicle.seats,
    luggage: vehicle.luggage,
    ac: vehicle.ac,
    fuel: formatFuelType(vehicle.fuel) as CabVehicle["fuel"],
    pricePerKm: Number(vehicle.pricePerKm),
    minFare: Number(vehicle.minFare),
    popular: vehicle.popular,
    recommended: vehicle.recommended,
    imageLabel: vehicle.imageLabel,
    imageUrl: vehicle.imageUrl,
    description: vehicle.description,
    features: vehicle.features,
  };
}

function mapHomepageVehicle(vehicle: {
  slug: string;
  name: string;
  seats: number;
  luggage: string;
  imageLabel: string;
  imageUrl: string | null;
}): HomepageVehicle {
  return {
    id: vehicle.slug,
    name: vehicle.name,
    capacity: `${vehicle.seats} passengers`,
    luggage: vehicle.luggage,
    // Short card tagline — same role as "Budget city rides" in the defaults
    bestFor: vehicle.imageLabel,
    imageUrl: vehicle.imageUrl,
  };
}

/**
 * Active bookable fleet for /cabs. Falls back to the static seed list when the
 * database has no active vehicles yet, so the site keeps working during setup.
 */
export async function getPublicCabFleet(): Promise<CabVehicle[]> {
  "use cache";
  cacheTag(VEHICLES_CACHE_TAG);
  cacheLife("hours");

  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { isActive: true },
      orderBy: [{ recommended: "desc" }, { popular: "desc" }, { name: "asc" }],
    });

    if (vehicles.length === 0) return cabFleet;
    return vehicles.map(mapDbVehicle);
  } catch (error) {
    logDbFallback("fleet/cabs", error);
    return cabFleet;
  }
}

/**
 * Homepage "Popular vehicles" grid.
 * Uses active vehicles marked Popular in admin. If none exist, returns the
 * static marketing defaults (Hatchback, Sedan, Ertiga, …).
 */
export async function getHomepageVehicles(): Promise<HomepageVehicle[]> {
  "use cache";
  cacheTag(VEHICLES_CACHE_TAG);
  cacheLife("hours");

  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { isActive: true, popular: true },
      orderBy: [{ recommended: "desc" }, { name: "asc" }],
      take: 8,
    });

    if (vehicles.length === 0) return defaultHomepageVehicles;
    return vehicles.map(mapHomepageVehicle);
  } catch (error) {
    logDbFallback("fleet/homepage", error);
    return defaultHomepageVehicles;
  }
}
