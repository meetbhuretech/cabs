"use client";

import { useActionState } from "react";
import { createTestimonialAction, updateTestimonialAction, type TestimonialFormState } from "@/app/admin/(panel)/testimonials/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminTestimonialDetail } from "@/lib/cms-shared";

export function TestimonialForm({ mode, item, notice }: { mode: "create" | "edit"; item?: AdminTestimonialDetail; notice?: string }) {
  const action = mode === "create" ? createTestimonialAction : updateTestimonialAction.bind(null, item!.id);
  const [state, formAction] = useActionState(action, {} as TestimonialFormState);
  return (
    <form action={formAction} className="max-w-3xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Name" name="name" error={state.fieldErrors?.name}><input id="name" name="name" required defaultValue={fieldFromFormState(state, "name", item?.name ?? "")} className={adminInputClass(state.fieldErrors?.name)} /></AdminFormField>
        <AdminFormField label="Location" name="location" error={state.fieldErrors?.location}><input id="location" name="location" required defaultValue={fieldFromFormState(state, "location", item?.location ?? "")} className={adminInputClass(state.fieldErrors?.location)} /></AdminFormField>
        <AdminFormField label="Rating (1–5)" name="rating" error={state.fieldErrors?.rating}><input id="rating" name="rating" type="number" min={1} max={5} defaultValue={fieldFromFormState(state, "rating", String(item?.rating ?? 5))} className={adminInputClass(state.fieldErrors?.rating)} /></AdminFormField>
        <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}><input id="sortOrder" name="sortOrder" type="number" defaultValue={fieldFromFormState(state, "sortOrder", String(item?.sortOrder ?? 0))} className={adminInputClass(state.fieldErrors?.sortOrder)} /></AdminFormField>
      </div>
      <AdminFormField label="Quote" name="quote" error={state.fieldErrors?.quote}><textarea id="quote" name="quote" required defaultValue={fieldFromFormState(state, "quote", item?.quote ?? "")} className={adminTextareaClass(state.fieldErrors?.quote)} /></AdminFormField>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", item?.isActive ?? true)} className="h-4 w-4" /> Active</label>
      <div className="flex gap-3 border-t pt-4"><AdminSubmitButton label={mode === "create" ? "Create" : "Save"} /><AdminButton href="/admin/testimonials" variant="outline">Back to testimonials</AdminButton></div>
    </form>
  );
}
