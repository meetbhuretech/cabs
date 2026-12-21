"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paymentStatusUpdateSchema } from "@/lib/validation";

export async function updatePaymentStatusAction(
  id: string,
  _previous: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  await requirePermission("payments:manage");
  const parsed = paymentStatusUpdateSchema.safeParse({
    status: formData.get("status"),
  });
  if (!parsed.success) return { error: "Invalid status." };

  const payment = await prisma.payment.findUnique({
    where: { id },
    select: { id: true, bookingId: true },
  });
  if (!payment) return { error: "Payment not found." };

  try {
    await prisma.payment.update({
      where: { id },
      data: { status: parsed.data.status },
    });
    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: { paymentStatus: parsed.data.status },
    });
  } catch (error) {
    console.error("[admin-payments status]", error);
    return { error: "Could not update payment status." };
  }

  revalidatePath("/admin/payments");
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${payment.bookingId}`);
  revalidatePath("/admin/dashboard");
  return {};
}
