"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  formValuesFromFormData,
  getImageFile,
  wantsImageRemoved,
  type AdminFormState,
} from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { revalidateSiteContent } from "@/lib/admin-revalidate";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deletePublicImageByUrl, uploadPublicImage } from "@/lib/storage";
import { galleryFormSchema } from "@/lib/validation";

export type GalleryFormState = AdminFormState;

function parseMeta(formData: FormData) {
  const values = formValuesFromFormData(formData);
  const parsed = galleryFormSchema.safeParse({
    label: formData.get("label"),
    aspect: formData.get("aspect"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<GalleryFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." } as GalleryFormState;
  }
  return { ok: true as const, data: parsed.data };
}

function revalidate() {
  revalidateSiteContent();
  revalidatePath("/admin/gallery");
}

export async function createGalleryItemAction(_p: GalleryFormState, formData: FormData): Promise<GalleryFormState> {
  await requirePermission("content:manage");
  const parsed = parseMeta(formData);
  if (!("ok" in parsed)) return parsed;

  const imageFile = getImageFile(formData);
  if (!imageFile) {
    return { error: "Image is required.", fieldErrors: { image: "Upload an image." }, values: formValuesFromFormData(formData) };
  }
  const uploaded = await uploadPublicImage(imageFile, "gallery");
  if (!uploaded.ok) {
    return { error: uploaded.error, fieldErrors: { image: uploaded.error }, values: formValuesFromFormData(formData) };
  }

  let id: string;
  try {
    const row = await prisma.galleryItem.create({
      data: { ...parsed.data, imageUrl: uploaded.publicUrl },
      select: { id: true },
    });
    id = row.id;
  } catch (error) {
    logAdminPrismaError("admin-gallery create", error);
    await deletePublicImageByUrl(uploaded.publicUrl);
    return { error: adminPrismaErrorMessage(error, "Could not create gallery item."), values: formValuesFromFormData(formData) };
  }
  revalidate();
  redirect(`/admin/gallery/${id}/edit?created=1`);
}

export async function updateGalleryItemAction(id: string, _p: GalleryFormState, formData: FormData): Promise<GalleryFormState> {
  await requirePermission("content:manage");
  const existing = await prisma.galleryItem.findUnique({ where: { id }, select: { id: true, imageUrl: true } });
  if (!existing) return { error: "Not found." };

  const parsed = parseMeta(formData);
  if (!("ok" in parsed)) return parsed;

  const imageFile = getImageFile(formData);
  const removeImage = wantsImageRemoved(formData);
  let nextUrl: string | undefined;
  let uploadedUrl: string | null = null;

  if (imageFile) {
    const uploaded = await uploadPublicImage(imageFile, "gallery");
    if (!uploaded.ok) {
      return { error: uploaded.error, fieldErrors: { image: uploaded.error }, values: formValuesFromFormData(formData) };
    }
    uploadedUrl = uploaded.publicUrl;
    nextUrl = uploaded.publicUrl;
  } else if (removeImage) {
    return { error: "Gallery items require an image.", fieldErrors: { image: "Upload a replacement image." } };
  }

  try {
    await prisma.galleryItem.update({
      where: { id },
      data: { ...parsed.data, ...(nextUrl ? { imageUrl: nextUrl } : {}) },
    });
  } catch (error) {
    logAdminPrismaError("admin-gallery update", error);
    if (uploadedUrl) await deletePublicImageByUrl(uploadedUrl);
    return { error: adminPrismaErrorMessage(error, "Could not save."), values: formValuesFromFormData(formData) };
  }

  if (uploadedUrl && existing.imageUrl && existing.imageUrl !== uploadedUrl) {
    await deletePublicImageByUrl(existing.imageUrl);
  }

  revalidate();
  redirect(`/admin/gallery/${id}/edit?saved=1`);
}

export async function deleteGalleryItemAction(id: string) {
  await requirePermission("content:manage");
  const row = await prisma.galleryItem.findUnique({ where: { id }, select: { imageUrl: true } });
  await prisma.galleryItem.delete({ where: { id } });
  await deletePublicImageByUrl(row?.imageUrl);
  revalidate();
  redirect("/admin/gallery");
}
