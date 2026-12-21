"use client";

import { useActionState } from "react";
import type { BookingStatus, PaymentStatus } from "@prisma/client";
import { updateBookingStatusAction } from "@/app/admin/(panel)/bookings/actions";
import { AdminStatusSelect } from "@/components/admin/shared/AdminStatusSelect";
import type { AdminFormState } from "@/lib/admin-form-state";

const BOOKING_STATUSES = ["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
const PAYMENT_STATUSES = ["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"] as const;

type Props = {
  id: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  field: "bookingStatus" | "paymentStatus";
};

export function BookingStatusSelect({
  id,
  bookingStatus,
  paymentStatus,
  field,
}: Props) {
  const [state, formAction, pending] = useActionState(
    updateBookingStatusAction.bind(null, id),
    {} as AdminFormState,
  );
  const options = field === "bookingStatus" ? BOOKING_STATUSES : PAYMENT_STATUSES;
  const value = field === "bookingStatus" ? bookingStatus : paymentStatus;

  return (
    <form action={formAction} className="flex min-w-0 flex-col items-stretch sm:items-end">
      {field !== "bookingStatus" ? (
        <input type="hidden" name="bookingStatus" value={bookingStatus} />
      ) : null}
      {field !== "paymentStatus" ? (
        <input type="hidden" name="paymentStatus" value={paymentStatus} />
      ) : null}
      <AdminStatusSelect
        name={field}
        value={value}
        options={options}
        disabled={pending}
        submitOnChange
        className="w-full sm:w-auto"
      />
      {state.error ? (
        <p className="mt-1 text-xs text-[#DC2626]">{state.error}</p>
      ) : null}
    </form>
  );
}
