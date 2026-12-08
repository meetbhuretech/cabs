import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BookingStatusForm } from "@/components/admin/bookings/BookingStatusForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminBooking } from "@/lib/bookings-admin";
import { formatCalendarDate, formatCurrencyInr } from "@/lib/format";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Booking Detail" };

export default function Page({ params }: PageProps<"/admin/bookings/[id]">) {
  return <Suspense fallback={<LoadingState />}><Content params={params} /></Suspense>;
}

async function Content({ params }: { params: PageProps<"/admin/bookings/[id]">["params"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "bookings:view")) return <AccessDenied />;
  const { id } = await params;
  const booking = await getAdminBooking(id);
  if (!booking) notFound();
  const canManage = can(admin.role, "bookings:manage");

  return (
    <>
      <AdminPageHeader
        title={booking.bookingNumber}
        description={`${booking.customerName} · ${formatCalendarDate(booking.pickupDate)}`}
        backHref="/admin/bookings"
        backLabel="Back to bookings"
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge status={booking.bookingStatus} />
        <StatusBadge status={booking.paymentStatus} />
      </div>
      {canManage && <BookingStatusForm booking={booking} />}
      <dl className="mt-6 grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2">
        <div><dt className="text-xs font-semibold text-[#64748B]">Customer</dt><dd>{booking.customerName}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Email</dt><dd>{booking.customerEmail}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Phone</dt><dd>{booking.customerPhone}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Vehicle</dt><dd>{booking.vehicleName}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Pickup</dt><dd>{booking.pickupLocation} · {booking.pickupTime}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Destination</dt><dd>{booking.destination}</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Trip</dt><dd>{booking.tripType} · {booking.passengers} passengers · {booking.distanceKm} km</dd></div>
        <div><dt className="text-xs font-semibold text-[#64748B]">Total</dt><dd className="text-lg font-semibold">{formatCurrencyInr(booking.totalAmount)}</dd></div>
      </dl>
    </>
  );
}
