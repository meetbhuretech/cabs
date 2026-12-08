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
import { faqFormSchema } from "@/lib/validation";

export type FaqFormState = AdminFormState;

function parse(formData: FormData) {
  const values = formValuesFromFormData(formData);
  const parsed = faqFormSchema.safeParse({
    question: formData.get("question"),
    answer: formData.get("answer"),
    category: formData.get("category"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: NonNullable<FaqFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." } as FaqFormState;
  }
  return { ok: true as const, data: parsed.data };
}

function revalidate() {
  revalidateSiteContent();
  revalidatePath("/admin/faqs");
}

export async function createFaqAction(_p: FaqFormState, formData: FormData): Promise<FaqFormState> {
  await requirePermission("content:manage");
  const parsed = parse(formData);
  if (!("ok" in parsed)) return parsed;
  let id: string;
  try {
    const row = await prisma.faq.create({ data: parsed.data, select: { id: true } });
    id = row.id;
  } catch (error) {
    logAdminPrismaError("admin-faqs create", error);
    return { error: adminPrismaErrorMessage(error, "Could not create FAQ."), values: formValuesFromFormData(formData) };
  }
  revalidate();
  redirect(`/admin/faqs/${id}/edit?created=1`);
}

export async function updateFaqAction(id: string, _p: FaqFormState, formData: FormData): Promise<FaqFormState> {
  await requirePermission("content:manage");
  if (!(await prisma.faq.findUnique({ where: { id }, select: { id: true } }))) return { error: "Not found." };
  const parsed = parse(formData);
  if (!("ok" in parsed)) return parsed;
  try {
    await prisma.faq.update({ where: { id }, data: parsed.data });
  } catch (error) {
    logAdminPrismaError("admin-faqs update", error);
    return { error: adminPrismaErrorMessage(error, "Could not save FAQ."), values: formValuesFromFormData(formData) };
  }
  revalidate();
  redirect(`/admin/faqs/${id}/edit?saved=1`);
}

export async function deleteFaqAction(id: string) {
  await requirePermission("content:manage");
  await prisma.faq.delete({ where: { id } });
  revalidate();
  redirect("/admin/faqs");
}
