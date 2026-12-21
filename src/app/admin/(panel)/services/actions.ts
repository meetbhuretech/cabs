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
import { serviceContentFormSchema } from "@/lib/validation";

export type ServiceContentFormState = AdminFormState;

function parse(formData: FormData) {
  const values = formValuesFromFormData(formData);
  const parsed = serviceContentFormSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    shortTitle: formData.get("shortTitle"),
    description: formData.get("description"),
    heroTitle: formData.get("heroTitle"),
    heroDescription: formData.get("heroDescription"),
    highlights: formData.get("highlights"),
    idealFor: formData.get("idealFor"),
    inclusions: formData.get("inclusions"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<ServiceContentFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." } as ServiceContentFormState;
  }
  return { ok: true as const, data: parsed.data };
}

export async function updateServiceContentAction(id: string, _p: ServiceContentFormState, formData: FormData): Promise<ServiceContentFormState> {
  await requirePermission("content:manage");
  const parsed = parse(formData);
  if (!("ok" in parsed)) return parsed;
  try {
    await prisma.serviceContent.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-services update", error);
    return { error: adminPrismaErrorMessage(error, "Could not save."), values: formValuesFromFormData(formData) };
  }
  revalidateSiteContent();
  revalidatePath("/admin/services");
  redirect(`/admin/services/${id}/edit?saved=1`);
}

export async function toggleServiceContentAction(id: string) {
  await requirePermission("content:manage");
  const row = await prisma.serviceContent.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!row) return { ok: false as const, error: "Not found." };
  await prisma.serviceContent.update({
    where: { id },
    data: { isActive: !row.isActive },
  });
  revalidateSiteContent();
  revalidatePath("/admin/services");
  return { ok: true as const, isActive: !row.isActive };
}
