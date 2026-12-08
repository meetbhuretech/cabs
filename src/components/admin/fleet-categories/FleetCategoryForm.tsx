"use client";

import { useActionState } from "react";
import { updateFleetCategoryAction, type FleetCategoryFormState } from "@/app/admin/(panel)/vehicle-categories/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass, adminTextareaClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminFleetCategoryListItem } from "@/lib/fleet-categories-admin";
import { formatVehicleCategory } from "@/lib/vehicles-shared";

export function FleetCategoryForm({ category, notice }: { category: AdminFleetCategoryListItem; notice?: string }) {
  const [state, formAction] = useActionState(updateFleetCategoryAction.bind(null, category.id), {} as FleetCategoryFormState);
  return (
    <form action={formAction} className="max-w-2xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <p className="text-sm text-[#64748B]">Enum key: <strong>{category.key}</strong> ({formatVehicleCategory(category.key)})</p>
      <AdminFormField label="Display label" name="label" error={state.fieldErrors?.label}>
        <input id="label" name="label" required defaultValue={fieldFromFormState(state, "label", category.label)} className={adminInputClass(state.fieldErrors?.label)} />
      </AdminFormField>
      <AdminFormField label="Description" name="description" error={state.fieldErrors?.description}>
        <textarea id="description" name="description" defaultValue={fieldFromFormState(state, "description", category.description)} className={adminTextareaClass(state.fieldErrors?.description)} />
      </AdminFormField>
      <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}>
        <input id="sortOrder" name="sortOrder" type="number" defaultValue={fieldFromFormState(state, "sortOrder", String(category.sortOrder))} className={adminInputClass(state.fieldErrors?.sortOrder)} />
      </AdminFormField>
      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", category.isActive)} className="h-4 w-4" /> Active on website
      </label>
      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton label="Save changes" />
        <AdminButton href="/admin/vehicle-categories" variant="outline">Back to categories</AdminButton>
      </div>
    </form>
  );
}
