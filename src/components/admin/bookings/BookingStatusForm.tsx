"use client";

import { useActionState } from "react";
import { updateBookingStatusAction } from "@/app/admin/(panel)/bookings/actions";
import { AdminStatusSelect } from "@/components/admin/shared/AdminStatusSelect";
import { AdminSubmitButton } from "@/components/admin/shared/form-ui";
import type { AdminFormState } from "@/lib/admin-form-state";
import type { AdminBookingDetail } from "@/lib/bookings-admin";

const BOOKING_STATUSES = ["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
const PAYMENT_STATUSES = ["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"] as const;

export function BookingStatusForm({ booking }: { booking: AdminBookingDetail }) {
  const [state, formAction] = useActionState(
    updateBookingStatusAction.bind(null, booking.id),
    {} as AdminFormState,
  );

  return (
    <form
      action={formAction}
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-end"
    >
      {state.error && (
        <p className="w-full text-sm text-[#B91C1C]">{state.error}</p>
      )}
      {state.values?.saved === "1" && !state.error && (
        <p className="w-full text-sm text-[#15803D]">Status updated.</p>
      )}
      <label className="min-w-0 w-full text-sm sm:w-auto">
        <span className="mb-1.5 block font-semibold text-[#0F172A]">Booking status</span>
        <AdminStatusSelect
          name="bookingStatus"
          value={booking.bookingStatus}
          options={BOOKING_STATUSES}
          size="md"
          className="w-full sm:w-auto"
        />
      </label>
      <label className="min-w-0 w-full text-sm sm:w-auto">
        <span className="mb-1.5 block font-semibold text-[#0F172A]">Payment status</span>
        <AdminStatusSelect
          name="paymentStatus"
          value={booking.paymentStatus}
          options={PAYMENT_STATUSES}
          size="md"
          className="w-full sm:w-auto"
        />
      </label>
      <AdminSubmitButton label="Update status" variant="outline" />
    </form>
  );
}
