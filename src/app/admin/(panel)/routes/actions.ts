"use server";

import { Prisma } from "@prisma/client";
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
import { isRouteSlugTaken } from "@/lib/routes-admin";
import { suggestRouteSlug } from "@/lib/routes-shared";
import { allocateUniqueSlug } from "@/lib/slug";
import { routeFormSchema } from "@/lib/validation";

export type RouteFormState = AdminFormState;

function parseForm(
  formData: FormData,
  slug: string,
): RouteFormState | { ok: true; data: ReturnType<typeof routeFormSchema.parse> } {
  const values = formValuesFromFormData(formData);
  const parsed = routeFormSchema.safeParse({
    slug,
    fromCity: formData.get("fromCity"),
    toCity: formData.get("toCity"),
    distanceKm: formData.get("distanceKm"),
    durationText: formData.get("durationText"),
    notes: formData.get("notes"),
    estimatedToll: formData.get("estimatedToll"),
    isPopular: formData.get("isPopular") ?? undefined,
    isActive: formData.get("isActive") ?? undefined,
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<RouteFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }
  return { ok: true, data: parsed.data };
}

function toData(data: ReturnType<typeof routeFormSchema.parse>) {
  return {
    slug: data.slug,
    fromCity: data.fromCity,
    toCity: data.toCity,
    distanceKm: new Prisma.Decimal(data.distanceKm),
    durationText: data.durationText,
    notes: data.notes,
    estimatedToll: new Prisma.Decimal(data.estimatedToll),
    isPopular: data.isPopular,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };
}

function revalidate() {
  revalidateSiteContent();
  revalidatePath("/admin/routes");
  revalidatePath("/admin/dashboard");
}

export async function createRouteAction(
  _prev: RouteFormState,
  formData: FormData,
): Promise<RouteFormState> {
  await requirePermission("routes:manage");
  const slug = await allocateUniqueSlug(
    suggestRouteSlug(
      String(formData.get("fromCity") ?? ""),
      String(formData.get("toCity") ?? ""),
    ),
    (candidate) => isRouteSlugTaken(candidate),
  );
  const parsed = parseForm(formData, slug);
  if (!("ok" in parsed)) return parsed;

  let id: string;
  try {
    const row = await prisma.route.create({
      data: toData(parsed.data),
      select: { id: true },
    });
    id = row.id;
  } catch (error) {
    logAdminPrismaError("admin-routes create", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not create route."),
      values: formValuesFromFormData(formData),
    };
  }
  revalidate();
  redirect(`/admin/routes/${id}/edit?created=1`);
}

export async function updateRouteAction(
  id: string,
  _prev: RouteFormState,
  formData: FormData,
): Promise<RouteFormState> {
  await requirePermission("routes:manage");
  const existing = await prisma.route.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });
  if (!existing) return { error: "Route not found." };

  // Keep existing slug on edit so public links stay stable.
  const parsed = parseForm(formData, existing.slug);
  if (!("ok" in parsed)) return parsed;

  try {
    await prisma.route.update({ where: { id }, data: toData(parsed.data) });
  } catch (error) {
    logAdminPrismaError("admin-routes update", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not save."),
      values: formValuesFromFormData(formData),
    };
  }
  revalidate();
  redirect(`/admin/routes/${id}/edit?saved=1`);
}

export async function toggleRouteActiveAction(id: string) {
  await requirePermission("routes:manage");
  const row = await prisma.route.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!row) return { ok: false as const, error: "Not found." };
  await prisma.route.update({
    where: { id },
    data: { isActive: !row.isActive },
  });
  revalidate();
  return { ok: true as const, isActive: !row.isActive };
}

export async function deleteRouteAction(id: string) {
  await requirePermission("routes:manage");
  try {
    await prisma.route.delete({ where: { id } });
  } catch (error) {
    logAdminPrismaError("admin-routes delete", error);
    return {
      ok: false as const,
      error: adminPrismaErrorMessage(error, "Could not delete."),
    };
  }
  revalidate();
  redirect("/admin/routes");
}
