import "server-only";

import type { PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AdminPaymentListItem = {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string | null;
  createdAt: Date;
  booking: {
    id: string;
    bookingNumber: string;
    customerName: string;
    customerEmail: string;
  };
};

export async function listAdminPayments(options?: {
  q?: string;
  status?: PaymentStatus | "all";
}): Promise<AdminPaymentListItem[]> {
  const q = options?.q?.trim();
  const status = options?.status ?? "all";

  const where: Prisma.PaymentWhereInput = {};
  if (status !== "all") where.status = status;
  if (q) {
    where.booking = {
      OR: [
        { bookingNumber: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerEmail: { contains: q, mode: "insensitive" } },
      ],
    };
  }

  const rows = await prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      booking: {
        select: {
          id: true,
          bookingNumber: true,
          customerName: true,
          customerEmail: true,
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status,
    method: row.method,
    createdAt: row.createdAt,
    booking: row.booking,
  }));
}
