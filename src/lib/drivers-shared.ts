import type { DriverStatus } from "@prisma/client";

export type DriverStatusFilter = "all" | "active" | "inactive";

export type AdminDriverListItem = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  status: DriverStatus;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminDriverDetail = AdminDriverListItem & {
  licenseNumber: string | null;
  notes: string | null;
};

export const DRIVER_STATUS_OPTIONS: { value: DriverStatus; label: string }[] = [
  { value: "AVAILABLE", label: "Available" },
  { value: "ON_TRIP", label: "On trip" },
  { value: "OFF_DUTY", label: "Off duty" },
];
