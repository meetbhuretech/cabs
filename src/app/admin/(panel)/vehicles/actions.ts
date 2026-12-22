"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { allocateUniqueSlug } from "@/lib/slug";
import {
  deleteVehicleImageByUrl,
  uploadVehicleImage,
} from "@/lib/storage";
import { vehicleFormSchema } from "@/lib/validation";
import { isVehicleSlugTaken } from "@/lib/vehicles-admin";
import { slugifyVehicleName } from "@/lib/vehicles-shared";

export type VehicleFormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

function parseVehicleForm(
  formData: FormData,
  slug: string,
): VehicleFormState | {
  ok: true;
  data: ReturnType<typeof vehicleFormSchema.parse>;
} {
  const values = formValues(formData);
  const parsed = vehicleFormSchema.safeParse({
    name: formData.get("name"),
    slug,
    category: formData.get("category"),
    seats: formData.get("seats"),
    luggage: formData.get("luggage"),
    fuel: formData.get("fuel"),
    pricePerKm: formData.get("pricePerKm"),
    minFare: formData.get("minFare"),
    imageLabel: formData.get("imageLabel"),
    description: formData.get("description"),
    features: formData.get("features"),
    ac: formData.get("ac") ?? undefined,
    popular: formData.get("popular") ?? undefined,
    recommended: formData.get("recommended") ?? undefined,
    isActive: formData.get("isActive") ?? undefined,
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<VehicleFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }

  return { ok: true, data: parsed.data };
}

function toPrismaData(
  data: ReturnType<typeof vehicleFormSchema.parse>,
  imageUrl?: string | null,
) {
  return {
    name: data.name,
    slug: data.slug,
    category: data.category,
    seats: data.seats,
    luggage: data.luggage,
    ac: data.ac,
    fuel: data.fuel,
    pricePerKm: new Prisma.Decimal(data.pricePerKm),
    minFare: new Prisma.Decimal(data.minFare),
    popular: data.popular,
    recommended: data.recommended,
    imageLabel: data.imageLabel,
    description: data.description,
    features: data.features,
    isActive: data.isActive,
    ...(imageUrl !== undefined ? { imageUrl } : {}),
  };
}

function getImageFile(formData: FormData): File | null {
  const value = formData.get("image");
  if (!(value instanceof File) || value.size <= 0) return null;
  return value;
}

function wantsImageRemoved(formData: FormData): boolean {
  const value = formData.get("removeImage");
  return value === "on" || value === "true" || value === "1";
}

function revalidateVehicleSurfaces(vehicleId?: string) {
  revalidatePath("/admin/vehicles");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  revalidatePath("/cabs");
  revalidatePath("/services");
  revalidatePath("/routes");
  if (vehicleId) revalidatePath(`/admin/vehicles/${vehicleId}/edit`);
}

export async function createVehicleAction(
  _previous: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  await requirePermission("vehicles:manage");

  const slug = await allocateUniqueSlug(
    slugifyVehicleName(String(formData.get("name") ?? "")),
    (candidate) => isVehicleSlugTaken(candidate),
  );
  const parsed = parseVehicleForm(formData, slug);
  if (!("ok" in parsed)) return parsed;

  const imageFile = getImageFile(formData);
  let imageUrl: string | null = null;

  if (imageFile) {
    const uploaded = await uploadVehicleImage(imageFile);
    if (!uploaded.ok) {
      return {
        error: uploaded.error,
        fieldErrors: { image: uploaded.error },
        values: formValues(formData),
      };
    }
    imageUrl = uploaded.publicUrl;
  }

  let id: string;
  try {
    const vehicle = await prisma.vehicle.create({
      data: toPrismaData(parsed.data, imageUrl),
      select: { id: true },
    });
    id = vehicle.id;
  } catch (error) {
    logAdminPrismaError("admin-vehicles create", error);
    if (imageUrl) await deleteVehicleImageByUrl(imageUrl);
    return {
      error: adminPrismaErrorMessage(error, "Could not create the vehicle. Please try again."),
      values: formValues(formData),
    };
  }

  revalidateVehicleSurfaces(id);
  redirect(`/admin/vehicles/${id}/edit?created=1`);
}

export async function updateVehicleAction(
  vehicleId: string,
  _previous: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  await requirePermission("vehicles:manage");

  const existing = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    select: { id: true, slug: true, imageUrl: true },
  });
  if (!existing) {
    return { error: "Vehicle not found." };
  }

  // Keep the existing slug on edit so booking/cab URLs stay stable.
  const parsed = parseVehicleForm(formData, existing.slug);
  if (!("ok" in parsed)) return parsed;

  const imageFile = getImageFile(formData);
  const removeImage = wantsImageRemoved(formData);
  let nextImageUrl: string | null | undefined = undefined;
  let uploadedUrl: string | null = null;

  if (imageFile) {
    const uploaded = await uploadVehicleImage(imageFile);
    if (!uploaded.ok) {
      return {
        error: uploaded.error,
        fieldErrors: { image: uploaded.error },
        values: formValues(formData),
      };
    }
    uploadedUrl = uploaded.publicUrl;
    nextImageUrl = uploaded.publicUrl;
  } else if (removeImage) {
    nextImageUrl = null;
  }

  try {
    await prisma.vehicle.update({
      where: { id: vehicleId },
      data: toPrismaData(parsed.data, nextImageUrl),
    });
  } catch (error) {
    logAdminPrismaError("admin-vehicles update", error);
    if (uploadedUrl) await deleteVehicleImageByUrl(uploadedUrl);
    return {
      error: adminPrismaErrorMessage(error, "Could not save changes. Please try again."),
      values: formValues(formData),
    };
  }

  if (
    (uploadedUrl || removeImage) &&
    existing.imageUrl &&
    existing.imageUrl !== uploadedUrl
  ) {
    await deleteVehicleImageByUrl(existing.imageUrl);
  }

  revalidateVehicleSurfaces(vehicleId);
  redirect(`/admin/vehicles/${vehicleId}/edit?saved=1`);
}

/** Quick photo upload/replace from the vehicles list (no full form needed). */
export async function updateVehicleImageAction(
  vehicleId: string,
  formData: FormData,
): Promise<
  { ok: true; imageUrl: string } | { ok: false; error: string }
> {
  await requirePermission("vehicles:manage");

  const imageFile = getImageFile(formData);
  if (!imageFile) return { ok: false, error: "Choose an image to upload." };

  const existing = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    select: { id: true, imageUrl: true },
  });
  if (!existing) return { ok: false, error: "Vehicle not found." };

  const uploaded = await uploadVehicleImage(imageFile);
  if (!uploaded.ok) return { ok: false, error: uploaded.error };

  try {
    await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { imageUrl: uploaded.publicUrl },
    });
  } catch (error) {
    logAdminPrismaError("admin-vehicles image", error);
    await deleteVehicleImageByUrl(uploaded.publicUrl);
    return {
      ok: false,
      error: adminPrismaErrorMessage(error, "Could not save the photo."),
    };
  }

  if (existing.imageUrl) await deleteVehicleImageByUrl(existing.imageUrl);
  revalidateVehicleSurfaces(vehicleId);
  return { ok: true, imageUrl: uploaded.publicUrl };
}

export async function toggleVehicleActiveAction(vehicleId: string) {
  await requirePermission("vehicles:manage");

  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    select: { id: true, isActive: true },
  });
  if (!vehicle) {
    return { ok: false as const, error: "Vehicle not found." };
  }

  await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { isActive: !vehicle.isActive },
  });

  revalidateVehicleSurfaces(vehicleId);
  return { ok: true as const, isActive: !vehicle.isActive };
}

export async function deleteVehicleAction(vehicleId: string) {
  await requirePermission("vehicles:manage");

  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    select: {
      id: true,
      imageUrl: true,
      _count: { select: { bookings: true } },
    },
  });

  if (!vehicle) {
    return { ok: false as const, error: "Vehicle not found." };
  }

  if (vehicle._count.bookings > 0) {
    return {
      ok: false as const,
      error:
        "This vehicle has bookings, so it cannot be deleted. Deactivate it instead.",
    };
  }

  try {
    await prisma.vehicle.delete({ where: { id: vehicleId } });
  } catch (error) {
    logAdminPrismaError("admin-vehicles delete", error);
    return { ok: false as const, error: adminPrismaErrorMessage(error, "Could not delete the vehicle.") };
  }

  await deleteVehicleImageByUrl(vehicle.imageUrl);
  revalidateVehicleSurfaces();
  redirect("/admin/vehicles");
}
