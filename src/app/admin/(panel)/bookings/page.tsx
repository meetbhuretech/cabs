import type { Metadata } from "next";
import type { BookingStatus, PaymentStatus } from "@prisma/client";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import {
  adminFilterBarClass,
  adminFilterInputClass,
  adminFilterSelectClass,
} from "@/components/admin/shared/form-ui";
import { BookingsTable } from "@/components/admin/bookings/BookingsTable";
import { requireAdmin } from "@/lib/auth";
import { getStatusLabel } from "@/lib/admin-status";
import { listAdminBookings } from "@/lib/bookings-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Bookings" };

export default function Page({ searchParams }: PageProps<"/admin/bookings">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/bookings">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "bookings:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const bookingStatus = typeof params.bookingStatus === "string" ? params.bookingStatus : "all";
  const paymentStatus = typeof params.paymentStatus === "string" ? params.paymentStatus : "all";
  const createdFrom = typeof params.createdFrom === "string" ? params.createdFrom : "";
  const createdTo = typeof params.createdTo === "string" ? params.createdTo : "";
  const hasFilters =
    Boolean(q) || bookingStatus !== "all" || paymentStatus !== "all" || Boolean(createdFrom) || Boolean(createdTo);
  const bookings = await listAdminBookings({
    q,
    bookingStatus: bookingStatus === "all" ? "all" : (bookingStatus as BookingStatus),
    paymentStatus: paymentStatus === "all" ? "all" : (paymentStatus as PaymentStatus),
    createdFrom,
    createdTo,
  });
  const canManage = can(admin.role, "bookings:manage");
  return (
    <>
      <AdminPageHeader
        title="Bookings"
        description="All customer trip requests. Update status, add a desk booking, or delete a record."
        actions={
          canManage ? (
            <AdminButton href="/admin/bookings/new" leftIcon={<Plus className="h-4 w-4" />}>
              Add Booking
            </AdminButton>
          ) : undefined
        }
      />
      <form method="get" className={adminFilterBarClass}>
        <input name="q" defaultValue={q} placeholder="Search booking, name, email, phone" className={adminFilterInputClass} />
        <select name="bookingStatus" defaultValue={bookingStatus} className={adminFilterSelectClass}>
          <option value="all">All booking statuses</option>
          {["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"].map((s) => (
            <option key={s} value={s}>{getStatusLabel(s)}</option>
          ))}
        </select>
        <select name="paymentStatus" defaultValue={paymentStatus} className={adminFilterSelectClass}>
          <option value="all">All payment statuses</option>
          {["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => (
            <option key={s} value={s}>{getStatusLabel(s)}</option>
          ))}
        </select>
        <label className="flex w-full items-center gap-2 text-xs font-semibold text-[#475569] sm:w-auto">
          <span className="shrink-0">Booked from</span>
          <input
            type="date"
            name="createdFrom"
            defaultValue={createdFrom}
            max={createdTo || undefined}
            className={`${adminFilterInputClass} sm:min-w-0 sm:flex-none`}
          />
        </label>
        <label className="flex w-full items-center gap-2 text-xs font-semibold text-[#475569] sm:w-auto">
          <span className="shrink-0">to</span>
          <input
            type="date"
            name="createdTo"
            defaultValue={createdTo}
            min={createdFrom || undefined}
            className={`${adminFilterInputClass} sm:min-w-0 sm:flex-none`}
          />
        </label>
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Filter</AdminButton>
        {hasFilters && (
          <AdminButton href="/admin/bookings" variant="ghost" className="w-full sm:w-auto">Clear</AdminButton>
        )}
      </form>
      <BookingsTable bookings={bookings} canManage={canManage} />
    </>
  );
}
