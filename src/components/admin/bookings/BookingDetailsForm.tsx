"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import {
  updateAdminBookingDetailsAction,
  type AdminBookingFormState,
} from "@/app/admin/(panel)/bookings/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import {
  AdminFormField,
  AdminSubmitButton,
  adminInputClass,
} from "@/components/admin/shared/form-ui";
import { fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminBookingDetail } from "@/lib/bookings-admin";

const TRIP_TYPES = [
  { value: "ONE_WAY", label: "One Way" },
  { value: "ROUND_TRIP", label: "Round Trip" },
  { value: "LOCAL", label: "Local" },
  { value: "AIRPORT", label: "Airport" },
] as const;

function dateInput(value: Date | null | undefined) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export function BookingDetailsForm({ booking }: { booking: AdminBookingDetail }) {
  const [state, formAction] = useActionState(
    updateAdminBookingDetailsAction.bind(null, booking.id),
    {} as AdminBookingFormState,
  );

  return (
    <form action={formAction} className="mt-6 min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-base font-semibold text-[#0F172A]">Edit booking details</h2>
      {state.error && (
        <p className="flex gap-2 text-sm text-[#B91C1C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Customer name" name="customerName" error={state.fieldErrors?.customerName}>
          <input
            id="customerName"
            name="customerName"
            required
            defaultValue={fieldFromFormState(state, "customerName", booking.customerName)}
            className={adminInputClass(state.fieldErrors?.customerName)}
          />
        </AdminFormField>
        <AdminFormField label="Phone" name="customerPhone" error={state.fieldErrors?.customerPhone}>
          <input
            id="customerPhone"
            name="customerPhone"
            required
            defaultValue={fieldFromFormState(state, "customerPhone", booking.customerPhone)}
            className={adminInputClass(state.fieldErrors?.customerPhone)}
          />
        </AdminFormField>
        <AdminFormField label="Email" name="customerEmail" error={state.fieldErrors?.customerEmail}>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            required
            defaultValue={fieldFromFormState(state, "customerEmail", booking.customerEmail)}
            className={adminInputClass(state.fieldErrors?.customerEmail)}
          />
        </AdminFormField>
        <AdminFormField label="Passengers" name="passengers" error={state.fieldErrors?.passengers}>
          <input
            id="passengers"
            name="passengers"
            type="number"
            min={1}
            max={40}
            required
            defaultValue={fieldFromFormState(state, "passengers", String(booking.passengers))}
            className={adminInputClass(state.fieldErrors?.passengers)}
          />
        </AdminFormField>
        <AdminFormField label="Pickup" name="pickupLocation" error={state.fieldErrors?.pickupLocation}>
          <input
            id="pickupLocation"
            name="pickupLocation"
            required
            defaultValue={fieldFromFormState(state, "pickupLocation", booking.pickupLocation)}
            className={adminInputClass(state.fieldErrors?.pickupLocation)}
          />
        </AdminFormField>
        <AdminFormField label="Destination" name="destination" error={state.fieldErrors?.destination}>
          <input
            id="destination"
            name="destination"
            required
            defaultValue={fieldFromFormState(state, "destination", booking.destination)}
            className={adminInputClass(state.fieldErrors?.destination)}
          />
        </AdminFormField>
        <AdminFormField label="Pickup date" name="pickupDate" error={state.fieldErrors?.pickupDate}>
          <input
            id="pickupDate"
            name="pickupDate"
            type="date"
            required
            defaultValue={fieldFromFormState(state, "pickupDate", dateInput(booking.pickupDate))}
            className={adminInputClass(state.fieldErrors?.pickupDate)}
          />
        </AdminFormField>
        <AdminFormField label="Pickup time" name="pickupTime" error={state.fieldErrors?.pickupTime}>
          <input
            id="pickupTime"
            name="pickupTime"
            type="time"
            required
            defaultValue={fieldFromFormState(state, "pickupTime", booking.pickupTime)}
            className={adminInputClass(state.fieldErrors?.pickupTime)}
          />
        </AdminFormField>
        <AdminFormField label="Trip type" name="tripType" error={state.fieldErrors?.tripType}>
          <select
            id="tripType"
            name="tripType"
            defaultValue={fieldFromFormState(state, "tripType", booking.tripType)}
            className={adminInputClass(state.fieldErrors?.tripType)}
          >
            {TRIP_TYPES.map((trip) => (
              <option key={trip.value} value={trip.value}>
                {trip.label}
              </option>
            ))}
          </select>
        </AdminFormField>
        <AdminFormField label="Return date" name="returnDate" error={state.fieldErrors?.returnDate}>
          <input
            id="returnDate"
            name="returnDate"
            type="date"
            defaultValue={fieldFromFormState(state, "returnDate", dateInput(booking.returnDate))}
            className={adminInputClass(state.fieldErrors?.returnDate)}
          />
        </AdminFormField>
        <AdminFormField label="Return time" name="returnTime" error={state.fieldErrors?.returnTime}>
          <input
            id="returnTime"
            name="returnTime"
            type="time"
            defaultValue={fieldFromFormState(state, "returnTime", booking.returnTime ?? "")}
            className={adminInputClass(state.fieldErrors?.returnTime)}
          />
        </AdminFormField>
      </div>
      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton label="Save details" />
        <AdminButton href={`/admin/bookings/${booking.id}`} variant="outline">
          Reset
        </AdminButton>
      </div>
    </form>
  );
}
