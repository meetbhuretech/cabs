import "server-only";

import type { InquiryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AdminEnquiryListItem = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
};

export async function listAdminEnquiries(options?: {
  q?: string;
  status?: InquiryStatus | "all";
}): Promise<AdminEnquiryListItem[]> {
  const q = options?.q?.trim();
  const status = options?.status ?? "all";

  const where: Prisma.ContactInquiryWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status !== "all") where.status = status;

  return prisma.contactInquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminEnquiry(
  id: string,
): Promise<AdminEnquiryListItem | null> {
  return prisma.contactInquiry.findUnique({ where: { id } });
}
