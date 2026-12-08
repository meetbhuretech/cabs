"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookingStatusUpdateSchema } from "@/lib/validation";

export async function updateBookingStatusAction(
  bookingId: string,
  formData: FormData,
) {
  await requirePermission("bookings:manage");

  const parsed = bookingStatusUpdateSchema.safeParse({
    bookingStatus: formData.get("bookingStatus"),
    paymentStatus: formData.get("paymentStatus"),
  });
  if (!parsed.success) {
    return { ok: false as const, error: "Invalid status values." };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true },
  });
  if (!booking) return { ok: false as const, error: "Booking not found." };

  await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data: {
        bookingStatus: parsed.data.bookingStatus,
        paymentStatus: parsed.data.paymentStatus,
      },
    }),
    prisma.payment.updateMany({
      where: { bookingId },
      data: { status: parsed.data.paymentStatus },
    }),
  ]);

  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/payments");
  return { ok: true as const };
}
