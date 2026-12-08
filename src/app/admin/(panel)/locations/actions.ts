"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  formValuesFromFormData,
  type AdminFormState,
} from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { revalidateSiteContent } from "@/lib/admin-revalidate";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { locationFormSchema } from "@/lib/validation";

export type LocationFormState = AdminFormState;

function parseForm(formData: FormData): LocationFormState | { ok: true; data: ReturnType<typeof locationFormSchema.parse> } {
  const values = formValuesFromFormData(formData);
  const parsed = locationFormSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    city: formData.get("city"),
    state: formData.get("state"),
    type: formData.get("type"),
    isPopular: formData.get("isPopular") ?? undefined,
    isActive: formData.get("isActive") ?? undefined,
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<LocationFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }
  return { ok: true, data: parsed.data };
}

function revalidate() {
  revalidateSiteContent();
  revalidatePath("/admin/locations");
  revalidatePath("/admin/dashboard");
}

export async function createLocationAction(
  _previous: LocationFormState,
  formData: FormData,
): Promise<LocationFormState> {
  await requirePermission("locations:manage");
  const parsed = parseForm(formData);
  if (!("ok" in parsed)) return parsed;

  let id: string;
  try {
    const row = await prisma.location.create({ data: parsed.data, select: { id: true } });
    id = row.id;
  } catch (error) {
    logAdminPrismaError("admin-locations create", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not create the location."),
      values: formValuesFromFormData(formData),
    };
  }

  revalidate();
  redirect(`/admin/locations/${id}/edit?created=1`);
}

export async function updateLocationAction(
  id: string,
  _previous: LocationFormState,
  formData: FormData,
): Promise<LocationFormState> {
  await requirePermission("locations:manage");
  const existing = await prisma.location.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return { error: "Location not found." };

  const parsed = parseForm(formData);
  if (!("ok" in parsed)) return parsed;

  try {
    await prisma.location.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-locations update", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not save changes."),
      values: formValuesFromFormData(formData),
    };
  }

  revalidate();
  redirect(`/admin/locations/${id}/edit?saved=1`);
}

export async function toggleLocationActiveAction(id: string) {
  await requirePermission("locations:manage");
  const row = await prisma.location.findUnique({ where: { id }, select: { isActive: true } });
  if (!row) return { ok: false as const, error: "Location not found." };
  await prisma.location.update({ where: { id }, data: { isActive: !row.isActive } });
  revalidate();
  return { ok: true as const, isActive: !row.isActive };
}

export async function deleteLocationAction(id: string) {
  await requirePermission("locations:manage");
  try {
    await prisma.location.delete({ where: { id } });
  } catch (error) {
    logAdminPrismaError("admin-locations delete", error);
    return {
      ok: false as const,
      error: adminPrismaErrorMessage(error, "Could not delete the location."),
    };
  }
  revalidate();
  redirect("/admin/locations");
}
