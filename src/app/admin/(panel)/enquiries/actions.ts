"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { inquiryStatusUpdateSchema } from "@/lib/validation";

export async function updateEnquiryStatusAction(
  id: string,
  _previous: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  await requirePermission("enquiries:manage");
  const parsed = inquiryStatusUpdateSchema.safeParse({ status: formData.get("status") });
  if (!parsed.success) return { error: "Invalid status." };
  const row = await prisma.contactInquiry.findUnique({ where: { id }, select: { id: true } });
  if (!row) return { error: "Not found." };
  await prisma.contactInquiry.update({ where: { id }, data: { status: parsed.data.status } });
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/dashboard");
  return {};
}

export async function deleteEnquiryAction(id: string) {
  await requirePermission("enquiries:manage");
  const row = await prisma.contactInquiry.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!row) return { ok: false as const, error: "Not found." };
  await prisma.contactInquiry.delete({ where: { id } });
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/dashboard");
  return { ok: true as const };
}
