"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValuesFromFormData, type AdminFormState } from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { driverFormSchema } from "@/lib/validation";

export type DriverFormState = AdminFormState;

function parseForm(formData: FormData): DriverFormState | { ok: true; data: ReturnType<typeof driverFormSchema.parse> } {
  const values = formValuesFromFormData(formData);
  const parsed = driverFormSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    licenseNumber: formData.get("licenseNumber"),
    status: formData.get("status"),
    notes: formData.get("notes"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<DriverFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }
  return { ok: true, data: parsed.data };
}

function revalidate() {
  revalidatePath("/admin/drivers");
}

export async function createDriverAction(_prev: DriverFormState, formData: FormData): Promise<DriverFormState> {
  await requirePermission("drivers:manage");
  const parsed = parseForm(formData);
  if (!("ok" in parsed)) return parsed;
  let id: string;
  try {
    const row = await prisma.driver.create({ data: parsed.data, select: { id: true } });
    id = row.id;
  } catch (error) {
    logAdminPrismaError("admin-drivers create", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not create driver."),
      values: formValuesFromFormData(formData),
    };
  }
  revalidate();
  redirect(`/admin/drivers/${id}/edit?created=1`);
}

export async function updateDriverAction(id: string, _prev: DriverFormState, formData: FormData): Promise<DriverFormState> {
  await requirePermission("drivers:manage");
  if (!(await prisma.driver.findUnique({ where: { id }, select: { id: true } }))) {
    return { error: "Driver not found." };
  }
  const parsed = parseForm(formData);
  if (!("ok" in parsed)) return parsed;
  try {
    await prisma.driver.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-drivers update", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not save."),
      values: formValuesFromFormData(formData),
    };
  }
  revalidate();
  redirect(`/admin/drivers/${id}/edit?saved=1`);
}

export async function toggleDriverActiveAction(id: string) {
  await requirePermission("drivers:manage");
  const row = await prisma.driver.findUnique({ where: { id }, select: { isActive: true } });
  if (!row) return { ok: false as const, error: "Not found." };
  await prisma.driver.update({ where: { id }, data: { isActive: !row.isActive } });
  revalidate();
  return { ok: true as const, isActive: !row.isActive };
}

export async function deleteDriverAction(id: string) {
  await requirePermission("drivers:manage");
  try {
    await prisma.driver.delete({ where: { id } });
  } catch (error) {
    logAdminPrismaError("admin-drivers delete", error);
    return {
      ok: false as const,
      error: adminPrismaErrorMessage(error, "Could not delete."),
    };
  }
  revalidate();
  redirect("/admin/drivers");
}
