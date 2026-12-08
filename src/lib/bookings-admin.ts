import "server-only";

import type { BookingStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AdminBookingListItem = {
  id: string;
  bookingNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: string;
  destination: string;
  vehicleName: string;
  pickupDate: Date;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  createdAt: Date;
};

export type AdminBookingDetail = AdminBookingListItem & {
  pickupTime: string;
  returnDate: Date | null;
  returnTime: string | null;
  tripType: string;
  passengers: number;
  distanceKm: number;
  pricePerKm: number;
  baseFare: number;
  driverAllowance: number;
  tollCharges: number;
  parkingCharges: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  vehicleId: string;
};

export async function listAdminBookings(options?: {
  q?: string;
  bookingStatus?: BookingStatus | "all";
  paymentStatus?: PaymentStatus | "all";
}): Promise<AdminBookingListItem[]> {
  const q = options?.q?.trim();
  const bookingStatus = options?.bookingStatus ?? "all";
  const paymentStatus = options?.paymentStatus ?? "all";

  const where: Prisma.BookingWhereInput = {};
  if (q) {
    where.OR = [
      { bookingNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerEmail: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } },
    ];
  }
  if (bookingStatus !== "all") where.bookingStatus = bookingStatus;
  if (paymentStatus !== "all") where.paymentStatus = paymentStatus;

  const rows = await prisma.booking.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    bookingNumber: row.bookingNumber,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    pickupLocation: row.pickupLocation,
    destination: row.destination,
    vehicleName: row.vehicleName,
    pickupDate: row.pickupDate,
    totalAmount: Number(row.totalAmount),
    paymentStatus: row.paymentStatus,
    bookingStatus: row.bookingStatus,
    createdAt: row.createdAt,
  }));
}

export async function getAdminBooking(
  id: string,
): Promise<AdminBookingDetail | null> {
  const row = await prisma.booking.findUnique({ where: { id } });
  if (!row) return null;
  return {
    id: row.id,
    bookingNumber: row.bookingNumber,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    pickupLocation: row.pickupLocation,
    destination: row.destination,
    vehicleName: row.vehicleName,
    pickupDate: row.pickupDate,
    pickupTime: row.pickupTime,
    returnDate: row.returnDate,
    returnTime: row.returnTime,
    tripType: row.tripType,
    passengers: row.passengers,
    distanceKm: Number(row.distanceKm),
    pricePerKm: Number(row.pricePerKm),
    baseFare: Number(row.baseFare),
    driverAllowance: Number(row.driverAllowance),
    tollCharges: Number(row.tollCharges),
    parkingCharges: Number(row.parkingCharges),
    totalAmount: Number(row.totalAmount),
    paymentStatus: row.paymentStatus,
    bookingStatus: row.bookingStatus,
    razorpayOrderId: row.razorpayOrderId,
    razorpayPaymentId: row.razorpayPaymentId,
    vehicleId: row.vehicleId,
    createdAt: row.createdAt,
  };
}
