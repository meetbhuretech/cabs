import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import { BookingDetailsForm } from "@/components/admin/bookings/BookingDetailsForm";
import { BookingStatusForm } from "@/components/admin/bookings/BookingStatusForm";
import { deleteBookingAction } from "@/app/admin/(panel)/bookings/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminBooking } from "@/lib/bookings-admin";
import { formatCalendarDate, formatCurrencyInr } from "@/lib/format";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Booking Detail" };

export default function Page({
  params,
  searchParams,
}: PageProps<"/admin/bookings/[id]">) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/bookings/[id]">["params"];
  searchParams: PageProps<"/admin/bookings/[id]">["searchParams"];
}) {
  const admin = await requireAdmin();
  if (!can(admin.role, "bookings:view")) return <AccessDenied />;
  const { id } = await params;
  const booking = await getAdminBooking(id);
  if (!booking) notFound();
  const canManage = can(admin.role, "bookings:manage");
  const sp = await searchParams;
  const saved = sp.saved === "1";

  return (
    <>
      <AdminPageHeader
        title={booking.bookingNumber}
        description={`${booking.customerName} · ${formatCalendarDate(booking.pickupDate)}`}
        backHref="/admin/bookings"
        backLabel="Back to bookings"
        actions={
          canManage ? (
            <AdminDeleteButton
              title="Delete this booking?"
              description="The booking and its payment record will be removed. This cannot be undone."
              onDelete={deleteBookingAction.bind(null, booking.id)}
            />
          ) : undefined
        }
      />
      {saved ? (
        <p className="mb-4 rounded-lg bg-[#16A34A]/10 px-3 py-2 text-sm text-[#15803D]">
          Booking details saved.
        </p>
      ) : null}
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge status={booking.bookingStatus} />
        <StatusBadge status={booking.paymentStatus} />
      </div>
      {canManage && <BookingStatusForm booking={booking} />}
      <dl className="mt-6 grid min-w-0 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div><dt className="text-xs font-semibold text-[#64748B]">Customer</dt><dd>{booking.customerName}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Email</dt><dd>{booking.customerEmail}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Phone</dt><dd>{booking.customerPhone}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Vehicle</dt><dd>{booking.vehicleName}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Pickup</dt><dd>{booking.pickupLocation} · {booking.pickupTime}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Destination</dt><dd>{booking.destination}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Trip</dt><dd>{booking.tripType} · {booking.passengers} passengers · {booking.distanceKm} km</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Total</dt><dd className="text-lg font-semibold">{formatCurrencyInr(booking.totalAmount)}</dd></div>
      </dl>
      {canManage ? <BookingDetailsForm booking={booking} /> : null}
    </>
  );
}
