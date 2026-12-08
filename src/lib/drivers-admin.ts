import "server-only";

import type { DriverStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  AdminDriverDetail,
  AdminDriverListItem,
  DriverStatusFilter,
} from "@/lib/drivers-shared";

export type {
  AdminDriverDetail,
  AdminDriverListItem,
  DriverStatusFilter,
} from "@/lib/drivers-shared";

export { DRIVER_STATUS_OPTIONS } from "@/lib/drivers-shared";

export async function listAdminDrivers(options?: {
  q?: string;
  status?: DriverStatusFilter;
  driverStatus?: DriverStatus | "all";
}): Promise<AdminDriverListItem[]> {
  const q = options?.q?.trim();
  const status = options?.status ?? "all";
  const driverStatus = options?.driverStatus ?? "all";

  const where: Prisma.DriverWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;
  if (driverStatus !== "all") where.status = driverStatus;

  return prisma.driver.findMany({
    where,
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      status: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function getAdminDriver(id: string): Promise<AdminDriverDetail | null> {
  return prisma.driver.findUnique({ where: { id } });
}
