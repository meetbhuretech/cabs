"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValuesFromFormData, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { adminProfileSchema } from "@/lib/validation";

export type AdminProfileFormState = AdminFormState;

export async function updateAdminProfileAction(
  _previous: AdminProfileFormState,
  formData: FormData,
): Promise<AdminProfileFormState> {
  const admin = await requireAdmin();
  const values = formValuesFromFormData(formData);
  const parsed = adminProfileSchema.safeParse({
    name: formData.get("name"),
    currentPassword: formData.get("currentPassword") || undefined,
    newPassword: formData.get("newPassword") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<AdminProfileFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }

  const data: { name: string; passwordHash?: string } = {
    name: parsed.data.name,
  };

  if (parsed.data.newPassword) {
    const account = await prisma.adminUser.findUnique({
      where: { id: admin.id },
      select: { passwordHash: true },
    });
    if (!account) return { error: "Account not found.", values };
    const matches = await verifyPassword(
      parsed.data.currentPassword ?? "",
      account.passwordHash,
    );
    if (!matches) {
      return {
        error: "Current password is incorrect.",
        fieldErrors: { currentPassword: "Current password is incorrect." },
        values,
      };
    }
    data.passwordHash = await hashPassword(parsed.data.newPassword);
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data,
  });

  revalidatePath("/admin/profile");
  redirect("/admin/profile?saved=1");
}
