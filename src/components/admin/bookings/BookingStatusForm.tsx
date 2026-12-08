"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { updateBookingStatusAction } from "@/app/admin/(panel)/bookings/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import type { AdminBookingDetail } from "@/lib/bookings-admin";

const BOOKING_STATUSES = ["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
const PAYMENT_STATUSES = ["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"] as const;

export function BookingStatusForm({ booking }: { booking: AdminBookingDetail }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4"
      action={(formData) => {
        startTransition(async () => {
          await updateBookingStatusAction(booking.id, formData);
          router.refresh();
        });
      }}
    >
      <label className="text-sm">
        <span className="mb-1 block font-semibold">Booking status</span>
        <select name="bookingStatus" defaultValue={booking.bookingStatus} className="h-10 rounded-lg border px-3">
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-semibold">Payment status</span>
        <select name="paymentStatus" defaultValue={booking.paymentStatus} className="h-10 rounded-lg border px-3">
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <AdminButton type="submit" loading={pending} variant="outline">
        Update status
      </AdminButton>
    </form>
  );
}
