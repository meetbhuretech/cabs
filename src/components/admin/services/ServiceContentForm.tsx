"use client";

import { useActionState } from "react";
import { updateServiceContentAction, type ServiceContentFormState } from "@/app/admin/(panel)/services/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminServiceContentDetail } from "@/lib/cms-shared";

function lines(values: string[]) {
  return values.join("\n");
}

export function ServiceContentForm({ service, notice }: { service: AdminServiceContentDetail; notice?: string }) {
  const [state, formAction] = useActionState(updateServiceContentAction.bind(null, service.id), {} as ServiceContentFormState);
  return (
    <form action={formAction} className="max-w-3xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <input type="hidden" name="slug" value={service.slug} />
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Title" name="title" error={state.fieldErrors?.title}><input id="title" name="title" required defaultValue={fieldFromFormState(state, "title", service.title)} className={adminInputClass(state.fieldErrors?.title)} /></AdminFormField>
        <AdminFormField label="Short title" name="shortTitle" error={state.fieldErrors?.shortTitle}><input id="shortTitle" name="shortTitle" required defaultValue={fieldFromFormState(state, "shortTitle", service.shortTitle)} className={adminInputClass(state.fieldErrors?.shortTitle)} /></AdminFormField>
      </div>
      <AdminFormField label="Card description" name="description" error={state.fieldErrors?.description}><textarea id="description" name="description" required defaultValue={fieldFromFormState(state, "description", service.description)} className={adminTextareaClass(state.fieldErrors?.description)} /></AdminFormField>
      <AdminFormField label="Hero title" name="heroTitle" error={state.fieldErrors?.heroTitle}><input id="heroTitle" name="heroTitle" required defaultValue={fieldFromFormState(state, "heroTitle", service.heroTitle)} className={adminInputClass(state.fieldErrors?.heroTitle)} /></AdminFormField>
      <AdminFormField label="Hero description" name="heroDescription" error={state.fieldErrors?.heroDescription}><textarea id="heroDescription" name="heroDescription" required defaultValue={fieldFromFormState(state, "heroDescription", service.heroDescription)} className={adminTextareaClass(state.fieldErrors?.heroDescription)} /></AdminFormField>
      <AdminFormField label="Highlights (one per line)" name="highlights" error={state.fieldErrors?.highlights}><textarea id="highlights" name="highlights" defaultValue={fieldFromFormState(state, "highlights", lines(service.highlights))} className={adminTextareaClass(state.fieldErrors?.highlights)} /></AdminFormField>
      <AdminFormField label="Ideal for (one per line)" name="idealFor" error={state.fieldErrors?.idealFor}><textarea id="idealFor" name="idealFor" defaultValue={fieldFromFormState(state, "idealFor", lines(service.idealFor))} className={adminTextareaClass(state.fieldErrors?.idealFor)} /></AdminFormField>
      <AdminFormField label="Inclusions (one per line)" name="inclusions" error={state.fieldErrors?.inclusions}><textarea id="inclusions" name="inclusions" defaultValue={fieldFromFormState(state, "inclusions", lines(service.inclusions))} className={adminTextareaClass(state.fieldErrors?.inclusions)} /></AdminFormField>
      <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}><input id="sortOrder" name="sortOrder" type="number" defaultValue={fieldFromFormState(state, "sortOrder", String(service.sortOrder))} className={adminInputClass(state.fieldErrors?.sortOrder)} /></AdminFormField>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", service.isActive)} className="h-4 w-4" /> Active</label>
      <div className="flex gap-3 border-t pt-4"><AdminSubmitButton label="Save" /><AdminButton href="/admin/services" variant="outline">Back to services</AdminButton></div>
    </form>
  );
}
