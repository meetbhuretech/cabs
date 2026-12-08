"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import {
  createLocationAction,
  updateLocationAction,
  type LocationFormState,
} from "@/app/admin/(panel)/locations/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import {
  AdminFormField,
  AdminSubmitButton,
  adminInputClass,
} from "@/components/admin/shared/form-ui";
import {
  checkboxFromFormState,
  fieldFromFormState,
} from "@/lib/admin-form-state";
import {
  LOCATION_TYPE_OPTIONS,
  type AdminLocationDetail,
} from "@/lib/locations-shared";

type Props = {
  mode: "create" | "edit";
  location?: AdminLocationDetail;
  notice?: string;
};

const initial: LocationFormState = {};

export function LocationForm({ mode, location, notice }: Props) {
  const action =
    mode === "create"
      ? createLocationAction
      : updateLocationAction.bind(null, location!.id);
  const [state, formAction] = useActionState(action, initial);

  return (
    <form
      action={formAction}
      className="max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
    >
      {notice && (
        <p className="rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/10 px-3 py-2 text-sm text-[#15803D]">
          {notice}
        </p>
      )}
      {state.error && (
        <p className="flex items-start gap-2 rounded-lg border border-[#DC2626]/30 bg-[#DC2626]/10 px-3 py-2 text-sm text-[#B91C1C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Name" name="name" error={state.fieldErrors?.name}>
          <input
            id="name"
            name="name"
            required
            defaultValue={fieldFromFormState(state, "name", location?.name ?? "")}
            className={adminInputClass(state.fieldErrors?.name)}
          />
        </AdminFormField>
        <AdminFormField
          label="Tag / type"
          name="type"
          error={state.fieldErrors?.type}
          hint="Shown as a pill in the homepage From / To dropdown."
        >
          <select
            id="type"
            name="type"
            defaultValue={fieldFromFormState(state, "type", location?.type ?? "AREA")}
            className={adminInputClass(state.fieldErrors?.type)}
          >
            {LOCATION_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </AdminFormField>
        <AdminFormField
          label="Subtitle / description"
          name="description"
          error={state.fieldErrors?.description}
          hint="Optional line under the name, e.g. Pavagadh (Mahakali Temple), Gujarat."
        >
          <input
            id="description"
            name="description"
            defaultValue={fieldFromFormState(
              state,
              "description",
              location?.description ?? "",
            )}
            className={adminInputClass(state.fieldErrors?.description)}
            placeholder="Full place label shown in dropdown"
          />
        </AdminFormField>
        <AdminFormField label="City" name="city" error={state.fieldErrors?.city}>
          <input
            id="city"
            name="city"
            defaultValue={fieldFromFormState(state, "city", location?.city ?? "Surat")}
            className={adminInputClass(state.fieldErrors?.city)}
          />
        </AdminFormField>
        <AdminFormField label="State" name="state" error={state.fieldErrors?.state}>
          <input
            id="state"
            name="state"
            defaultValue={fieldFromFormState(state, "state", location?.state ?? "Gujarat")}
            className={adminInputClass(state.fieldErrors?.state)}
          />
        </AdminFormField>
        <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}>
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={fieldFromFormState(
              state,
              "sortOrder",
              String(location?.sortOrder ?? 0),
            )}
            className={adminInputClass(state.fieldErrors?.sortOrder)}
          />
        </AdminFormField>
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A]">
          <input
            type="checkbox"
            name="isPopular"
            defaultChecked={checkboxFromFormState(state, "isPopular", location?.isPopular ?? false)}
            className="h-4 w-4 rounded border-slate-300"
          />
          Popular pickup
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A]">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={checkboxFromFormState(state, "isActive", location?.isActive ?? true)}
            className="h-4 w-4 rounded border-slate-300"
          />
          Active
        </label>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4">
        <AdminSubmitButton label={mode === "create" ? "Create location" : "Save changes"} />
        <AdminButton href="/admin/locations" variant="outline">
          Back to locations
        </AdminButton>
      </div>
    </form>
  );
}
