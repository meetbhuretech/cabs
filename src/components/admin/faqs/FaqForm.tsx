"use client";

import { useActionState } from "react";
import { createFaqAction, updateFaqAction, type FaqFormState } from "@/app/admin/(panel)/faqs/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminFaqDetail } from "@/lib/cms-shared";

export function FaqForm({ mode, faq, notice }: { mode: "create" | "edit"; faq?: AdminFaqDetail; notice?: string }) {
  const action = mode === "create" ? createFaqAction : updateFaqAction.bind(null, faq!.id);
  const [state, formAction] = useActionState(action, {} as FaqFormState);
  return (
    <form action={formAction} className="max-w-3xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <AdminFormField label="Question" name="question" error={state.fieldErrors?.question}>
        <input id="question" name="question" required defaultValue={fieldFromFormState(state, "question", faq?.question ?? "")} className={adminInputClass(state.fieldErrors?.question)} />
      </AdminFormField>
      <AdminFormField label="Answer" name="answer" error={state.fieldErrors?.answer}>
        <textarea id="answer" name="answer" required defaultValue={fieldFromFormState(state, "answer", faq?.answer ?? "")} className={adminTextareaClass(state.fieldErrors?.answer)} />
      </AdminFormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Category" name="category" error={state.fieldErrors?.category}>
          <input id="category" name="category" defaultValue={fieldFromFormState(state, "category", faq?.category ?? "General")} className={adminInputClass(state.fieldErrors?.category)} />
        </AdminFormField>
        <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}>
          <input id="sortOrder" name="sortOrder" type="number" defaultValue={fieldFromFormState(state, "sortOrder", String(faq?.sortOrder ?? 0))} className={adminInputClass(state.fieldErrors?.sortOrder)} />
        </AdminFormField>
      </div>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", faq?.isActive ?? true)} className="h-4 w-4" /> Active</label>
      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton label={mode === "create" ? "Create FAQ" : "Save"} />
        <AdminButton href="/admin/faqs" variant="outline">Back to FAQs</AdminButton>
      </div>
    </form>
  );
}
