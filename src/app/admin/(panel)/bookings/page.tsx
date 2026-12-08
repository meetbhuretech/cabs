import type { Metadata } from "next";
import type { BookingStatus, PaymentStatus } from "@prisma/client";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { BookingsTable } from "@/components/admin/bookings/BookingsTable";
import { requireAdmin } from "@/lib/auth";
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
  const bookings = await listAdminBookings({
    q,
    bookingStatus: bookingStatus === "all" ? "all" : (bookingStatus as BookingStatus),
    paymentStatus: paymentStatus === "all" ? "all" : (paymentStatus as PaymentStatus),
  });
  return (
    <>
      <AdminPageHeader title="Bookings" description="All customer trip requests and payments." />
      <form method="get" className="mb-4 grid gap-2 rounded-xl border bg-white p-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input name="q" defaultValue={q} placeholder="Search booking, name, email, phone" className="h-10 rounded-lg border px-3 text-sm" />
        <select name="bookingStatus" defaultValue={bookingStatus} className="h-10 rounded-lg border px-3 text-sm">
          <option value="all">All booking statuses</option>
          {["PENDING_PAYMENT", "CONFIRMED", "CANCELLED", "COMPLETED"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select name="paymentStatus" defaultValue={paymentStatus} className="h-10 rounded-lg border px-3 text-sm">
          <option value="all">All payment statuses</option>
          {["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <AdminButton type="submit" variant="outline">Filter</AdminButton>
      </form>
      <div className="rounded-xl border bg-white"><BookingsTable bookings={bookings} /></div>
    </>
  );
}
