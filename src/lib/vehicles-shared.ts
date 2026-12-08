import type { FuelType, VehicleCategory } from "@prisma/client";
import { slugify } from "@/lib/slug";

export const VEHICLE_CATEGORY_OPTIONS: {
  value: VehicleCategory;
  label: string;
}[] = [
  { value: "HATCHBACK", label: "Hatchback" },
  { value: "SEDAN", label: "Sedan" },
  { value: "SUV", label: "SUV" },
  { value: "MPV", label: "MPV" },
  { value: "TEMPO_TRAVELLER", label: "Tempo Traveller" },
  { value: "BUS", label: "Bus" },
];

export const FUEL_TYPE_OPTIONS: { value: FuelType; label: string }[] = [
  { value: "PETROL", label: "Petrol" },
  { value: "DIESEL", label: "Diesel" },
  { value: "CNG", label: "CNG" },
];

export type VehicleStatusFilter = "all" | "active" | "inactive";

export type AdminVehicleListItem = {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  seats: number;
  fuel: FuelType;
  pricePerKm: number;
  minFare: number;
  popular: boolean;
  recommended: boolean;
  imageUrl: string | null;
  isActive: boolean;
  bookingCount: number;
  updatedAt: Date;
};

export type AdminVehicleDetail = {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  seats: number;
  luggage: string;
  ac: boolean;
  fuel: FuelType;
  pricePerKm: number;
  minFare: number;
  popular: boolean;
  recommended: boolean;
  imageLabel: string;
  imageUrl: string | null;
  description: string;
  features: string[];
  isActive: boolean;
  bookingCount: number;
};

export function slugifyVehicleName(name: string): string {
  return slugify(name);
}

export function formatVehicleCategory(category: VehicleCategory): string {
  return (
    VEHICLE_CATEGORY_OPTIONS.find((option) => option.value === category)
      ?.label ?? category
  );
}

export function formatFuelType(fuel: FuelType): string {
  return (
    FUEL_TYPE_OPTIONS.find((option) => option.value === fuel)?.label ?? fuel
  );
}
