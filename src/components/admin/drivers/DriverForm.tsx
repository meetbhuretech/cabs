"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import { createDriverAction, updateDriverAction, type DriverFormState } from "@/app/admin/(panel)/drivers/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import { DRIVER_STATUS_OPTIONS, type AdminDriverDetail } from "@/lib/drivers-shared";

export function DriverForm({ mode, driver, notice }: { mode: "create" | "edit"; driver?: AdminDriverDetail; notice?: string }) {
  const action = mode === "create" ? createDriverAction : updateDriverAction.bind(null, driver!.id);
  const [state, formAction] = useActionState(action, {} as DriverFormState);

  return (
    <form action={formAction} className="max-w-3xl space-y-6 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="rounded-lg bg-[#16A34A]/10 px-3 py-2 text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="flex gap-2 text-sm text-[#B91C1C]"><AlertCircle className="h-4 w-4" />{state.error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Name" name="name" error={state.fieldErrors?.name}>
          <input id="name" name="name" required defaultValue={fieldFromFormState(state, "name", driver?.name ?? "")} className={adminInputClass(state.fieldErrors?.name)} />
        </AdminFormField>
        <AdminFormField label="Phone" name="phone" error={state.fieldErrors?.phone}>
          <input id="phone" name="phone" required defaultValue={fieldFromFormState(state, "phone", driver?.phone ?? "")} className={adminInputClass(state.fieldErrors?.phone)} />
        </AdminFormField>
        <AdminFormField label="Email" name="email" error={state.fieldErrors?.email}>
          <input id="email" name="email" type="email" defaultValue={fieldFromFormState(state, "email", driver?.email ?? "")} className={adminInputClass(state.fieldErrors?.email)} />
        </AdminFormField>
        <AdminFormField label="License" name="licenseNumber" error={state.fieldErrors?.licenseNumber}>
          <input id="licenseNumber" name="licenseNumber" defaultValue={fieldFromFormState(state, "licenseNumber", driver?.licenseNumber ?? "")} className={adminInputClass(state.fieldErrors?.licenseNumber)} />
        </AdminFormField>
        <AdminFormField label="Status" name="status" error={state.fieldErrors?.status}>
          <select id="status" name="status" defaultValue={fieldFromFormState(state, "status", driver?.status ?? "AVAILABLE")} className={adminInputClass(state.fieldErrors?.status)}>
            {DRIVER_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </AdminFormField>
      </div>
      <AdminFormField label="Notes" name="notes" error={state.fieldErrors?.notes}>
        <textarea id="notes" name="notes" defaultValue={fieldFromFormState(state, "notes", driver?.notes ?? "")} className={adminTextareaClass(state.fieldErrors?.notes)} />
      </AdminFormField>
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", driver?.isActive ?? true)} className="h-4 w-4" /> Active
      </label>
      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton label={mode === "create" ? "Create driver" : "Save changes"} />
        <AdminButton href="/admin/drivers" variant="outline">Back to drivers</AdminButton>
      </div>
    </form>
  );
}
