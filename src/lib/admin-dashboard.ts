import "server-only";

import { prisma } from "@/lib/prisma";
import type { DashboardStats, RecentBooking } from "@/types/admin";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Start of the current day in India Standard Time, as a UTC instant. */
function startOfTodayIst(): Date {
  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  return new Date(
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) -
      IST_OFFSET_MS,
  );
}

/**
 * Real numbers only. Returns `null` when the database cannot be queried, so the
 * UI can show an unavailable state instead of fake or zeroed-out figures.
 *
 * - Customers: distinct booking emails (a dedicated Customer model comes later).
 * - Revenue: bookings with a PAID payment status.
 * - Pending payments: unpaid, non-cancelled bookings.
 */
export async function getDashboardStats(): Promise<DashboardStats | null> {
  try {
    const todayStart = startOfTodayIst();

    const [
      totalBookings,
      todayBookings,
      pendingBookings,
      confirmedBookings,
      customerRows,
      newEnquiries,
      revenue,
      pendingPayments,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.booking.count({ where: { bookingStatus: "PENDING_PAYMENT" } }),
      prisma.booking.count({ where: { bookingStatus: "CONFIRMED" } }),
      prisma.$queryRaw<{ count: number }[]>`
        SELECT COUNT(DISTINCT LOWER("customerEmail"))::int AS count FROM "Booking"
      `,
      prisma.contactInquiry.count({ where: { status: "NEW" } }),
      prisma.booking.aggregate({
        where: { paymentStatus: "PAID" },
        _sum: { totalAmount: true },
      }),
      prisma.booking.aggregate({
        where: {
          paymentStatus: { in: ["CREATED", "PENDING"] },
          bookingStatus: { not: "CANCELLED" },
        },
        _sum: { totalAmount: true },
        _count: true,
      }),
    ]);

    return {
      totalBookings,
      todayBookings,
      pendingBookings,
      confirmedBookings,
      totalCustomers: customerRows[0]?.count ?? 0,
      newEnquiries,
      totalRevenue: Number(revenue._sum.totalAmount ?? 0),
      pendingPaymentsAmount: Number(pendingPayments._sum.totalAmount ?? 0),
      pendingPaymentsCount: pendingPayments._count,
    };
  } catch (error) {
    console.error("[admin-dashboard] stats failed", error);
    return null;
  }
}

export async function getRecentBookings(
  limit = 8,
): Promise<RecentBooking[] | null> {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        bookingNumber: true,
        customerName: true,
        pickupLocation: true,
        destination: true,
        vehicleName: true,
        pickupDate: true,
        totalAmount: true,
        paymentStatus: true,
        bookingStatus: true,
      },
    });

    return bookings.map((booking) => ({
      ...booking,
      totalAmount: Number(booking.totalAmount),
    }));
  } catch (error) {
    console.error("[admin-dashboard] recent bookings failed", error);
    return null;
  }
}
