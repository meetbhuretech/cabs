import type { LocationType } from "@prisma/client";
import type { BookingLocation } from "@/types";

export type LocationStatusFilter = "all" | "active" | "inactive";

export type AdminLocationListItem = {
  id: string;
  name: string;
  description: string | null;
  city: string;
  state: string;
  type: LocationType;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt: Date;
};

export type AdminLocationDetail = AdminLocationListItem;

export const LOCATION_TYPE_OPTIONS: { value: LocationType; label: string }[] = [
  { value: "CITY", label: "City" },
  { value: "AREA", label: "Area" },
  { value: "LANDMARK", label: "Landmark" },
  { value: "AIRPORT", label: "Airport" },
  { value: "TOURIST", label: "Tourist Destination" },
  { value: "PILGRIMAGE", label: "Pilgrimage" },
  { value: "HILL_STATION", label: "Hill Station" },
  { value: "OTHER", label: "Other" },
];

export function locationTypeLabel(type: LocationType | BookingLocation["type"]): string {
  return (
    LOCATION_TYPE_OPTIONS.find((option) => option.value === type)?.label ??
    type.replace(/_/g, " ")
  );
}

export function formatLocationDescription(input: {
  description?: string | null;
  name: string;
  city: string;
  state: string;
}): string {
  const custom = input.description?.trim();
  if (custom) return custom;
  if (input.city && input.state) return `${input.name}, ${input.city}, ${input.state}`;
  if (input.city) return `${input.name}, ${input.city}`;
  return input.name;
}

export function toBookingLocation(row: {
  id: string;
  name: string;
  description: string | null;
  city: string;
  state: string;
  type: LocationType;
  isPopular: boolean;
}): BookingLocation {
  return {
    id: row.id,
    name: row.name,
    description: formatLocationDescription(row),
    tag: locationTypeLabel(row.type),
    type: row.type,
    city: row.city,
    state: row.state,
    isPopular: row.isPopular,
  };
}
