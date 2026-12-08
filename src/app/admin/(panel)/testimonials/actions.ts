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
import { testimonialFormSchema } from "@/lib/validation";

export type TestimonialFormState = AdminFormState;

function parse(formData: FormData) {
  const values = formValuesFromFormData(formData);
  const parsed = testimonialFormSchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    rating: formData.get("rating"),
    quote: formData.get("quote"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<TestimonialFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." } as TestimonialFormState;
  }
  return { ok: true as const, data: parsed.data };
}

function revalidate() {
  revalidateSiteContent();
  revalidatePath("/admin/testimonials");
}

export async function createTestimonialAction(_p: TestimonialFormState, formData: FormData): Promise<TestimonialFormState> {
  await requirePermission("content:manage");
  const parsed = parse(formData);
  if (!("ok" in parsed)) return parsed;
  let row;
  try {
    row = await prisma.testimonial.create({ data: parsed.data, select: { id: true } });
  } catch (error) {
    logAdminPrismaError("admin-testimonials create", error);
    return { error: adminPrismaErrorMessage(error, "Could not create testimonial."), values: formValuesFromFormData(formData) };
  }
  revalidate();
  redirect(`/admin/testimonials/${row.id}/edit?created=1`);
}

export async function updateTestimonialAction(id: string, _p: TestimonialFormState, formData: FormData): Promise<TestimonialFormState> {
  await requirePermission("content:manage");
  const parsed = parse(formData);
  if (!("ok" in parsed)) return parsed;
  try {
    await prisma.testimonial.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-testimonials update", error);
    return { error: adminPrismaErrorMessage(error, "Could not save testimonial."), values: formValuesFromFormData(formData) };
  }
  revalidate();
  redirect(`/admin/testimonials/${id}/edit?saved=1`);
}

export async function deleteTestimonialAction(id: string) {
  await requirePermission("content:manage");
  await prisma.testimonial.delete({ where: { id } });
  revalidate();
  redirect("/admin/testimonials");
}
