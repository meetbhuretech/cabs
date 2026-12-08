"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import {
  createRouteAction,
  updateRouteAction,
  type RouteFormState,
} from "@/app/admin/(panel)/routes/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import {
  AdminFormField,
  AdminSubmitButton,
  adminInputClass,
  adminTextareaClass,
} from "@/components/admin/shared/form-ui";
import {
  checkboxFromFormState,
  fieldFromFormState,
} from "@/lib/admin-form-state";
import type { AdminRouteDetail } from "@/lib/routes-shared";

export function RouteForm({
  mode,
  route,
  notice,
}: {
  mode: "create" | "edit";
  route?: AdminRouteDetail;
  notice?: string;
}) {
  const action =
    mode === "create"
      ? createRouteAction
      : updateRouteAction.bind(null, route!.id);
  const [state, formAction] = useActionState(action, {} as RouteFormState);

  return (
    <form
      action={formAction}
      className="max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      {notice && (
        <p className="rounded-lg bg-[#16A34A]/10 px-3 py-2 text-sm text-[#15803D]">
          {notice}
        </p>
      )}
      {state.error && (
        <p className="flex gap-2 rounded-lg bg-[#DC2626]/10 px-3 py-2 text-sm text-[#B91C1C]">
          <AlertCircle className="h-4 w-4" /> {state.error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField
          label="From city"
          name="fromCity"
          error={state.fieldErrors?.fromCity}
        >
          <input
            id="fromCity"
            name="fromCity"
            required
            defaultValue={fieldFromFormState(
              state,
              "fromCity",
              route?.fromCity ?? "",
            )}
            className={adminInputClass(state.fieldErrors?.fromCity)}
          />
        </AdminFormField>
        <AdminFormField
          label="To city"
          name="toCity"
          error={state.fieldErrors?.toCity}
        >
          <input
            id="toCity"
            name="toCity"
            required
            defaultValue={fieldFromFormState(
              state,
              "toCity",
              route?.toCity ?? "",
            )}
            className={adminInputClass(state.fieldErrors?.toCity)}
          />
        </AdminFormField>
        <AdminFormField
          label="Distance (km)"
          name="distanceKm"
          error={state.fieldErrors?.distanceKm}
        >
          <input
            id="distanceKm"
            name="distanceKm"
            type="number"
            step="0.01"
            required
            defaultValue={fieldFromFormState(
              state,
              "distanceKm",
              route ? String(route.distanceKm) : "",
            )}
            className={adminInputClass(state.fieldErrors?.distanceKm)}
          />
        </AdminFormField>
        <AdminFormField
          label="Duration text"
          name="durationText"
          error={state.fieldErrors?.durationText}
        >
          <input
            id="durationText"
            name="durationText"
            required
            defaultValue={fieldFromFormState(
              state,
              "durationText",
              route?.durationText ?? "",
            )}
            placeholder="Approx. 4–5 hrs"
            className={adminInputClass(state.fieldErrors?.durationText)}
          />
        </AdminFormField>
        <AdminFormField
          label="Estimated toll (₹)"
          name="estimatedToll"
          error={state.fieldErrors?.estimatedToll}
        >
          <input
            id="estimatedToll"
            name="estimatedToll"
            type="number"
            step="0.01"
            defaultValue={fieldFromFormState(
              state,
              "estimatedToll",
              route ? String(route.estimatedToll) : "0",
            )}
            className={adminInputClass(state.fieldErrors?.estimatedToll)}
          />
        </AdminFormField>
        <AdminFormField
          label="Sort order"
          name="sortOrder"
          error={state.fieldErrors?.sortOrder}
        >
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            defaultValue={fieldFromFormState(
              state,
              "sortOrder",
              String(route?.sortOrder ?? 0),
            )}
            className={adminInputClass(state.fieldErrors?.sortOrder)}
          />
        </AdminFormField>
      </div>
      <AdminFormField
        label="Notes"
        name="notes"
        error={state.fieldErrors?.notes}
      >
        <textarea
          id="notes"
          name="notes"
          defaultValue={fieldFromFormState(state, "notes", route?.notes ?? "")}
          className={adminTextareaClass(state.fieldErrors?.notes)}
        />
      </AdminFormField>
      <div className="flex flex-wrap gap-4">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isPopular"
            defaultChecked={checkboxFromFormState(
              state,
              "isPopular",
              route?.isPopular ?? false,
            )}
            className="h-4 w-4"
          />{" "}
          Popular route
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={checkboxFromFormState(
              state,
              "isActive",
              route?.isActive ?? true,
            )}
            className="h-4 w-4"
          />{" "}
          Active
        </label>
      </div>
      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton
          label={mode === "create" ? "Create route" : "Save changes"}
        />
        <AdminButton href="/admin/routes" variant="outline">
          Back to routes
        </AdminButton>
      </div>
    </form>
  );
}
