"use client";

import { useActionState } from "react";
import { updateSiteSettingsAction, type SiteSettingsFormState } from "@/app/admin/(panel)/settings/actions";
import { AdminSubmitButton, AdminFormField, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { fieldFromFormState } from "@/lib/admin-form-state";
import type { ContentSiteSettings } from "@/lib/content";

export function SiteSettingsForm({ settings, notice }: { settings: ContentSiteSettings; notice?: string }) {
  const [state, formAction] = useActionState(updateSiteSettingsAction, {} as SiteSettingsFormState);
  return (
    <form action={formAction} className="max-w-2xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <AdminFormField label="Site name" name="siteName" error={state.fieldErrors?.siteName}><input id="siteName" name="siteName" required defaultValue={fieldFromFormState(state, "siteName", settings.siteName)} className={adminInputClass(state.fieldErrors?.siteName)} /></AdminFormField>
      <AdminFormField label="Tagline" name="tagline" error={state.fieldErrors?.tagline}><input id="tagline" name="tagline" required defaultValue={fieldFromFormState(state, "tagline", settings.tagline)} className={adminInputClass(state.fieldErrors?.tagline)} /></AdminFormField>
      <AdminFormField label="Business phone" name="businessPhone" error={state.fieldErrors?.businessPhone}><input id="businessPhone" name="businessPhone" required defaultValue={fieldFromFormState(state, "businessPhone", settings.businessPhone)} className={adminInputClass(state.fieldErrors?.businessPhone)} /></AdminFormField>
      <AdminFormField label="WhatsApp number" name="whatsappNumber" error={state.fieldErrors?.whatsappNumber}><input id="whatsappNumber" name="whatsappNumber" required defaultValue={fieldFromFormState(state, "whatsappNumber", settings.whatsappNumber)} className={adminInputClass(state.fieldErrors?.whatsappNumber)} /></AdminFormField>
      <AdminFormField label="Business email" name="businessEmail" error={state.fieldErrors?.businessEmail}><input id="businessEmail" name="businessEmail" type="email" required defaultValue={fieldFromFormState(state, "businessEmail", settings.businessEmail)} className={adminInputClass(state.fieldErrors?.businessEmail)} /></AdminFormField>
      <AdminFormField label="Business address" name="businessAddress" error={state.fieldErrors?.businessAddress}><textarea id="businessAddress" name="businessAddress" required defaultValue={fieldFromFormState(state, "businessAddress", settings.businessAddress)} className={adminTextareaClass(state.fieldErrors?.businessAddress)} /></AdminFormField>
      <AdminFormField label="Hours" name="hours" error={state.fieldErrors?.hours}><input id="hours" name="hours" required defaultValue={fieldFromFormState(state, "hours", settings.hours)} className={adminInputClass(state.fieldErrors?.hours)} /></AdminFormField>
      <div className="border-t pt-4"><AdminSubmitButton label="Save settings" /></div>
    </form>
  );
}
