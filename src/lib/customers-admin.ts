import "server-only";

import { prisma } from "@/lib/prisma";

export type AdminCustomerListItem = {
  email: string;
  name: string;
  phone: string;
  bookingCount: number;
  lastBookingAt: Date;
};

export async function listAdminCustomers(options?: {
  q?: string;
}): Promise<AdminCustomerListItem[]> {
  const q = options?.q?.trim().toLowerCase();

  const bookings = await prisma.booking.findMany({
    select: {
      customerEmail: true,
      customerName: true,
      customerPhone: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const byEmail = new Map<string, AdminCustomerListItem>();

  for (const booking of bookings) {
    const email = booking.customerEmail.trim().toLowerCase();
    const existing = byEmail.get(email);
    if (!existing) {
      byEmail.set(email, {
        email: booking.customerEmail,
        name: booking.customerName,
        phone: booking.customerPhone,
        bookingCount: 1,
        lastBookingAt: booking.createdAt,
      });
      continue;
    }
    existing.bookingCount += 1;
  }

  let rows = [...byEmail.values()].sort(
    (a, b) => b.lastBookingAt.getTime() - a.lastBookingAt.getTime(),
  );

  if (q) {
    rows = rows.filter(
      (row) =>
        row.email.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.phone.replace(/\D/g, "").includes(q.replace(/\D/g, "")),
    );
  }

  return rows;
}
