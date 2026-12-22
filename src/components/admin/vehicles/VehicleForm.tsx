"use client";

import Image from "next/image";
import { AlertCircle, ImagePlus, X } from "lucide-react";
import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import {
  createVehicleAction,
  updateVehicleAction,
  type VehicleFormState,
} from "@/app/admin/(panel)/vehicles/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { validateImageFile } from "@/lib/image-upload-shared";
import { cn } from "@/lib/utils";
import {
  FUEL_TYPE_OPTIONS,
  VEHICLE_CATEGORY_OPTIONS,
  type AdminVehicleDetail,
} from "@/lib/vehicles-shared";

type VehicleFormProps = {
  mode: "create" | "edit";
  vehicle?: AdminVehicleDetail;
  notice?: string;
};

const initialState: VehicleFormState = {};

function fieldValue(
  state: VehicleFormState,
  key: string,
  fallback = "",
): string {
  return state.values?.[key] ?? fallback;
}

function checkboxChecked(
  state: VehicleFormState,
  key: string,
  fallback: boolean,
): boolean {
  // After a failed submit, `values` is set. Missing checkbox keys mean unchecked.
  if (state.values) {
    const value = state.values[key];
    return value === "on" || value === "true" || value === "1";
  }
  return fallback;
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <AdminButton type="submit" loading={pending}>
      {pending ? "Saving…" : label}
    </AdminButton>
  );
}

function Field({
  label,
  name,
  error,
  children,
  hint,
}: {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-[#DC2626]" id={`${name}-error`}>
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p>
      )}
    </div>
  );
}

const inputClass = (error?: string) =>
  cn(
    "h-11 w-full rounded-lg border bg-white px-3.5 text-[15px] text-[#0F172A] transition-shadow placeholder:text-slate-400 focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]",
    error ? "border-[#DC2626]" : "border-slate-300",
  );

export function VehicleForm({ mode, vehicle, notice }: VehicleFormProps) {
  const action =
    mode === "create"
      ? createVehicleAction
      : updateVehicleAction.bind(null, vehicle!.id);

  const [state, formAction] = useActionState(action, initialState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    vehicle?.imageUrl ?? null,
  );
  const [removeImage, setRemoveImage] = useState(false);
  const [clientImageError, setClientImageError] = useState<string | null>(null);

  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-6" encType="multipart/form-data">
      {notice && !state.error && (
        <div
          role="status"
          className="rounded-lg border border-[#16A34A]/25 bg-[#16A34A]/5 px-3.5 py-3 text-sm text-[#15803D]"
        >
          {notice}
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#DC2626]/25 bg-[#DC2626]/5 px-3.5 py-3 text-sm text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{state.error}</p>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">Basics</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" error={errors.name}>
            <input
              id="name"
              name="name"
              defaultValue={fieldValue(state, "name", vehicle?.name ?? "")}
              className={inputClass(errors.name)}
              placeholder="Swift Dzire"
              required
            />
          </Field>
          <Field label="Category" name="category" error={errors.category}>
            <select
              id="category"
              name="category"
              defaultValue={fieldValue(
                state,
                "category",
                vehicle?.category ?? "SEDAN",
              )}
              className={inputClass(errors.category)}
            >
              {VEHICLE_CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Homepage tagline"
            name="imageLabel"
            error={errors.imageLabel}
            hint='Short line on the homepage card, e.g. "Budget city rides".'
          >
            <input
              id="imageLabel"
              name="imageLabel"
              defaultValue={fieldValue(
                state,
                "imageLabel",
                vehicle?.imageLabel ?? "",
              )}
              className={inputClass(errors.imageLabel)}
              placeholder="Budget city rides"
              required
            />
          </Field>
        </div>
        <div className="mt-4">
          <Field
            label="Description"
            name="description"
            error={errors.description}
          >
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={fieldValue(
                state,
                "description",
                vehicle?.description ?? "",
              )}
              className={cn(
                inputClass(errors.description),
                "h-auto min-h-[110px] resize-y py-2.5",
              )}
              placeholder="Describe when this vehicle is a good fit."
              required
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Capacity & pricing
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Seats" name="seats" error={errors.seats}>
            <input
              id="seats"
              name="seats"
              type="number"
              min={1}
              max={60}
              defaultValue={fieldValue(
                state,
                "seats",
                vehicle ? String(vehicle.seats) : "4",
              )}
              className={inputClass(errors.seats)}
              required
            />
          </Field>
          <Field label="Luggage" name="luggage" error={errors.luggage}>
            <input
              id="luggage"
              name="luggage"
              defaultValue={fieldValue(
                state,
                "luggage",
                vehicle?.luggage ?? "",
              )}
              className={inputClass(errors.luggage)}
              placeholder="2–3 medium bags"
              required
            />
          </Field>
          <Field label="Fuel" name="fuel" error={errors.fuel}>
            <select
              id="fuel"
              name="fuel"
              defaultValue={fieldValue(state, "fuel", vehicle?.fuel ?? "PETROL")}
              className={inputClass(errors.fuel)}
            >
              {FUEL_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Price per km (₹)"
            name="pricePerKm"
            error={errors.pricePerKm}
          >
            <input
              id="pricePerKm"
              name="pricePerKm"
              type="number"
              min={0.01}
              step="0.01"
              defaultValue={fieldValue(
                state,
                "pricePerKm",
                vehicle ? String(vehicle.pricePerKm) : "",
              )}
              className={inputClass(errors.pricePerKm)}
              placeholder="12"
              required
            />
          </Field>
          <Field label="Minimum fare (₹)" name="minFare" error={errors.minFare}>
            <input
              id="minFare"
              name="minFare"
              type="number"
              min={0.01}
              step="0.01"
              defaultValue={fieldValue(
                state,
                "minFare",
                vehicle ? String(vehicle.minFare) : "",
              )}
              className={inputClass(errors.minFare)}
              placeholder="1499"
              required
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Vehicle photo
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Upload a clear photo of the car. It appears automatically on the
          homepage, services pages and cab search.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {previewUrl && !removeImage ? (
              <Image
                src={previewUrl}
                alt={vehicle?.name || fieldValue(state, "name") || "Vehicle preview"}
                fill
                unoptimized={previewUrl.startsWith("blob:")}
                className="object-cover"
                sizes="180px"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-[#64748B]">
                <ImagePlus className="h-8 w-8" aria-hidden />
                <span className="text-xs font-medium">No photo yet</span>
              </div>
            )}
          </div>
          <div className="min-w-0 space-y-3">
            <Field
              label="Upload image"
              name="image"
              error={clientImageError ?? errors.image}
              hint="JPG, PNG, WEBP or GIF. Max 5 MB."
            >
              <input
                id="image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className={cn(
                  "block w-full text-sm text-[#0F172A] file:mr-3 file:rounded-lg file:border-0 file:bg-[#0B5ED7] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#0A53BE]",
                  errors.image && "text-[#DC2626]",
                )}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const problem = validateImageFile(file);
                  if (problem) {
                    // Reject immediately instead of failing after a slow upload.
                    setClientImageError(problem);
                    event.target.value = "";
                    return;
                  }
                  setClientImageError(null);
                  setRemoveImage(false);
                  setPreviewUrl(URL.createObjectURL(file));
                }}
              />
            </Field>
            {(vehicle?.imageUrl || previewUrl) && (
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0F172A] select-none">
                <input
                  type="checkbox"
                  name="removeImage"
                  checked={removeImage}
                  onChange={(event) => {
                    setRemoveImage(event.target.checked);
                    if (event.target.checked) {
                      setPreviewUrl(vehicle?.imageUrl ?? null);
                    }
                  }}
                  className="h-4 w-4 rounded border-slate-300 accent-[#DC2626]"
                />
                <X className="h-4 w-4 text-[#DC2626]" aria-hidden />
                Remove current photo
              </label>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">Features</h2>
        <div className="mt-4">
          <Field
            label="Feature list"
            name="features"
            error={errors.features}
            hint="Separate features with commas or new lines."
          >
            <textarea
              id="features"
              name="features"
              rows={4}
              defaultValue={fieldValue(
                state,
                "features",
                vehicle?.features.join("\n") ?? "",
              )}
              className={cn(
                inputClass(errors.features),
                "h-auto min-h-[110px] resize-y py-2.5",
              )}
              placeholder={"AC cabin\nMusic system\nClean interiors"}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">Visibility</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["ac", "Air conditioned", vehicle?.ac ?? true],
              [
                "popular",
                "Show on homepage (Popular vehicles)",
                vehicle?.popular ?? false,
              ],
              [
                "recommended",
                "Mark as recommended on /cabs",
                vehicle?.recommended ?? false,
              ],
              ["isActive", "Active (bookable)", vehicle?.isActive ?? true],
            ] as const
          ).map(([key, label, fallback]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-3 text-sm font-medium text-[#0F172A] select-none hover:bg-slate-50"
            >
              <input
                type="checkbox"
                name={key}
                defaultChecked={checkboxChecked(state, key, fallback)}
                className="h-4 w-4 rounded border-slate-300 accent-[#0B5ED7]"
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <AdminButton href="/admin/vehicles" variant="outline">
          Back to vehicles
        </AdminButton>
        <SubmitButton
          label={mode === "create" ? "Add vehicle" : "Save changes"}
        />
      </div>

      {mode === "edit" && (
        <p className="text-center text-xs text-[#64748B] sm:text-right">
          Bookings using this vehicle:{" "}
          <span className="font-semibold text-[#0F172A]">
            {vehicle?.bookingCount ?? 0}
          </span>
          .
        </p>
      )}
    </form>
  );
}
