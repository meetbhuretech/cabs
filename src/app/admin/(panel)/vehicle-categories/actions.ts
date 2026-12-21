"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValuesFromFormData, type AdminFormState } from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { revalidateFleetPublic } from "@/lib/admin-revalidate";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fleetCategoryFormSchema } from "@/lib/validation";

export type FleetCategoryFormState = AdminFormState;

export async function updateFleetCategoryAction(
  id: string,
  _prev: FleetCategoryFormState,
  formData: FormData,
): Promise<FleetCategoryFormState> {
  await requirePermission("vehicleCategories:manage");
  const values = formValuesFromFormData(formData);
  const parsed = fleetCategoryFormSchema.safeParse({
    label: formData.get("label"),
    description: formData.get("description"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<FleetCategoryFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }
  try {
    await prisma.fleetCategory.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-fleet-category update", error);
    return { error: adminPrismaErrorMessage(error, "Could not save."), values };
  }
  revalidateFleetPublic();
  revalidatePath("/admin/vehicle-categories");
  redirect(`/admin/vehicle-categories/${id}/edit?saved=1`);
}

export async function toggleFleetCategoryActiveAction(id: string) {
  await requirePermission("vehicleCategories:manage");
  const row = await prisma.fleetCategory.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!row) return { ok: false as const, error: "Not found." };
  await prisma.fleetCategory.update({
    where: { id },
    data: { isActive: !row.isActive },
  });
  revalidateFleetPublic();
  revalidatePath("/admin/vehicle-categories");
  return { ok: true as const, isActive: !row.isActive };
}
