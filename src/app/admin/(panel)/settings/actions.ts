"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValuesFromFormData, type AdminFormState } from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { revalidateSiteContent } from "@/lib/admin-revalidate";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { siteSettingsFormSchema } from "@/lib/validation";

export type SiteSettingsFormState = AdminFormState;

export async function updateSiteSettingsAction(
  _prev: SiteSettingsFormState,
  formData: FormData,
): Promise<SiteSettingsFormState> {
  await requirePermission("settings:manage");
  const values = formValuesFromFormData(formData);
  const parsed = siteSettingsFormSchema.safeParse({
    businessPhone: formData.get("businessPhone"),
    whatsappNumber: formData.get("whatsappNumber"),
    businessEmail: formData.get("businessEmail"),
    businessAddress: formData.get("businessAddress"),
    siteName: formData.get("siteName"),
    tagline: formData.get("tagline"),
    hours: formData.get("hours"),
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<SiteSettingsFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }

  const entries = Object.entries(parsed.data) as [string, string][];
  try {
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        }),
      ),
    );
  } catch (error) {
    logAdminPrismaError("admin-settings save", error);
    return { error: adminPrismaErrorMessage(error, "Could not save settings."), values };
  }

  revalidateSiteContent();
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
