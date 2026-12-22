"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import {
  createAdminBookingAction,
  type AdminBookingFormState,
} from "@/app/admin/(panel)/bookings/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import {
  AdminFormField,
  AdminSubmitButton,
  adminInputClass,
} from "@/components/admin/shared/form-ui";
import { getStatusLabel } from "@/lib/admin-status";
import { fieldFromFormState } from "@/lib/admin-form-state";

type VehicleOption = { id: string; name: string; seats: number };

const TRIP_TYPES = [
  { value: "ONE_WAY", label: "One Way" },
  { value: "ROUND_TRIP", label: "Round Trip" },
  { value: "LOCAL", label: "Local" },
  { value: "AIRPORT", label: "Airport" },
] as const;

const BOOKING_STATUSES = ["CONFIRMED", "PENDING_PAYMENT", "COMPLETED", "CANCELLED"] as const;
const PAYMENT_STATUSES = ["PENDING", "PAID", "CREATED", "FAILED", "REFUNDED"] as const;

export function BookingForm({ vehicles }: { vehicles: VehicleOption[] }) {
  const [state, formAction] = useActionState(
    createAdminBookingAction,
    {} as AdminBookingFormState,
  );

  return (
    <form action={formAction} className="max-w-3xl space-y-6 rounded-xl border bg-white p-4 sm:p-6">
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
            defaultValue={fieldFromFormState(state, "customerName")}
            className={adminInputClass(state.fieldErrors?.customerName)}
          />
        </AdminFormField>
        <AdminFormField label="Phone" name="customerPhone" error={state.fieldErrors?.customerPhone}>
          <input
            id="customerPhone"
            name="customerPhone"
            required
            defaultValue={fieldFromFormState(state, "customerPhone")}
            className={adminInputClass(state.fieldErrors?.customerPhone)}
          />
        </AdminFormField>
        <AdminFormField label="Email" name="customerEmail" error={state.fieldErrors?.customerEmail}>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            required
            defaultValue={fieldFromFormState(state, "customerEmail")}
            className={adminInputClass(state.fieldErrors?.customerEmail)}
          />
        </AdminFormField>
        <AdminFormField label="Vehicle" name="vehicleId" error={state.fieldErrors?.vehicleId}>
          <select
            id="vehicleId"
            name="vehicleId"
            required
            defaultValue={fieldFromFormState(state, "vehicleId")}
            className={adminInputClass(state.fieldErrors?.vehicleId)}
          >
            <option value="">Select vehicle</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} ({vehicle.seats} seats)
              </option>
            ))}
          </select>
        </AdminFormField>
        <AdminFormField label="Pickup" name="pickupLocation" error={state.fieldErrors?.pickupLocation}>
          <input
            id="pickupLocation"
            name="pickupLocation"
            required
            defaultValue={fieldFromFormState(state, "pickupLocation", "Surat")}
            className={adminInputClass(state.fieldErrors?.pickupLocation)}
          />
        </AdminFormField>
        <AdminFormField label="Destination" name="destination" error={state.fieldErrors?.destination}>
          <input
            id="destination"
            name="destination"
            required
            defaultValue={fieldFromFormState(state, "destination")}
            className={adminInputClass(state.fieldErrors?.destination)}
          />
        </AdminFormField>
        <AdminFormField label="Pickup date" name="pickupDate" error={state.fieldErrors?.pickupDate}>
          <input
            id="pickupDate"
            name="pickupDate"
            type="date"
            required
            defaultValue={fieldFromFormState(state, "pickupDate")}
            className={adminInputClass(state.fieldErrors?.pickupDate)}
          />
        </AdminFormField>
        <AdminFormField label="Pickup time" name="pickupTime" error={state.fieldErrors?.pickupTime}>
          <input
            id="pickupTime"
            name="pickupTime"
            type="time"
            required
            defaultValue={fieldFromFormState(state, "pickupTime")}
            className={adminInputClass(state.fieldErrors?.pickupTime)}
          />
        </AdminFormField>
        <AdminFormField label="Trip type" name="tripType" error={state.fieldErrors?.tripType}>
          <select
            id="tripType"
            name="tripType"
            defaultValue={fieldFromFormState(state, "tripType", "ONE_WAY")}
            className={adminInputClass(state.fieldErrors?.tripType)}
          >
            {TRIP_TYPES.map((trip) => (
              <option key={trip.value} value={trip.value}>
                {trip.label}
              </option>
            ))}
          </select>
        </AdminFormField>
        <AdminFormField label="Passengers" name="passengers" error={state.fieldErrors?.passengers}>
          <input
            id="passengers"
            name="passengers"
            type="number"
            min={1}
            max={40}
            required
            defaultValue={fieldFromFormState(state, "passengers", "1")}
            className={adminInputClass(state.fieldErrors?.passengers)}
          />
        </AdminFormField>
        <AdminFormField label="Return date" name="returnDate" error={state.fieldErrors?.returnDate} hint="Required for round trips">
          <input
            id="returnDate"
            name="returnDate"
            type="date"
            defaultValue={fieldFromFormState(state, "returnDate")}
            className={adminInputClass(state.fieldErrors?.returnDate)}
          />
        </AdminFormField>
        <AdminFormField label="Return time" name="returnTime" error={state.fieldErrors?.returnTime}>
          <input
            id="returnTime"
            name="returnTime"
            type="time"
            defaultValue={fieldFromFormState(state, "returnTime")}
            className={adminInputClass(state.fieldErrors?.returnTime)}
          />
        </AdminFormField>
      </div>

      <div className="space-y-4 border-t pt-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F172A]">Fare &amp; status</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Leave fare and distance empty to auto-calculate from the vehicle rate and route.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminFormField
            label="Total fare (₹)"
            name="totalAmount"
            error={state.fieldErrors?.totalAmount}
            hint="Optional. Overrides the calculated fare (all-inclusive)."
          >
            <input
              id="totalAmount"
              name="totalAmount"
              type="number"
              min={1}
              step="0.01"
              inputMode="decimal"
              defaultValue={fieldFromFormState(state, "totalAmount")}
              className={adminInputClass(state.fieldErrors?.totalAmount)}
            />
          </AdminFormField>
          <AdminFormField
            label="Distance (km)"
            name="distanceKm"
            error={state.fieldErrors?.distanceKm}
            hint="Optional. Used when the route is not in the route list."
          >
            <input
              id="distanceKm"
              name="distanceKm"
              type="number"
              min={1}
              step="0.1"
              inputMode="decimal"
              defaultValue={fieldFromFormState(state, "distanceKm")}
              className={adminInputClass(state.fieldErrors?.distanceKm)}
            />
          </AdminFormField>
          <AdminFormField label="Booking status" name="bookingStatus" error={state.fieldErrors?.bookingStatus}>
            <select
              id="bookingStatus"
              name="bookingStatus"
              defaultValue={fieldFromFormState(state, "bookingStatus", "CONFIRMED")}
              className={adminInputClass(state.fieldErrors?.bookingStatus)}
            >
              {BOOKING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </AdminFormField>
          <AdminFormField
            label="Payment status"
            name="paymentStatus"
            error={state.fieldErrors?.paymentStatus}
            hint="Choose Paid if the customer paid cash or UPI directly."
          >
            <select
              id="paymentStatus"
              name="paymentStatus"
              defaultValue={fieldFromFormState(state, "paymentStatus", "PENDING")}
              className={adminInputClass(state.fieldErrors?.paymentStatus)}
            >
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </AdminFormField>
        </div>
      </div>

      <div className="flex gap-3 border-t pt-4">
        <AdminSubmitButton label="Create booking" />
        <AdminButton href="/admin/bookings" variant="outline">
          Cancel
        </AdminButton>
      </div>
    </form>
  );
}
