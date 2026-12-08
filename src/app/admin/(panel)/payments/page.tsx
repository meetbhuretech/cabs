import type { Metadata } from "next";
import Link from "next/link";
import type { PaymentStatus } from "@prisma/client";
import { Suspense } from "react";
import { CreditCard } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { formatCurrencyInr } from "@/lib/format";
import { listAdminPayments } from "@/lib/payments-admin";
import { can } from "@/lib/permissions";
import type { AdminPaymentListItem } from "@/lib/payments-admin";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "Payments" };

export default function Page({ searchParams }: PageProps<"/admin/payments">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/payments">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "payments:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "all";
  const payments = await listAdminPayments({
    q,
    status: status === "all" ? "all" : (status as PaymentStatus),
  });
  const columns: AdminTableColumn<AdminPaymentListItem>[] = [
    {
      key: "booking",
      header: "Booking",
      primary: true,
      cell: (r) => (
        <Link href={`/admin/bookings/${r.booking.id}`} className="font-semibold text-[#0B5ED7] hover:underline">
          {r.booking.bookingNumber}
        </Link>
      ),
    },
    { key: "customer", header: "Customer", cell: (r) => r.booking.customerName },
    { key: "amount", header: "Amount", align: "right", cell: (r) => formatCurrencyInr(r.amount) },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "method", header: "Method", cell: (r) => r.method ?? "—" },
    { key: "date", header: "Created", cell: (r) => r.createdAt.toLocaleDateString("en-IN") },
  ];
  return (
    <>
      <AdminPageHeader title="Payments" description="Razorpay payment records linked to bookings." />
      <form method="get" className="mb-4 flex gap-2 rounded-xl border bg-white p-3">
        <input name="q" defaultValue={q} placeholder="Search booking or customer" className="h-10 min-w-[12rem] flex-1 rounded-lg border px-3 text-sm" />
        <select name="status" defaultValue={status} className="h-10 rounded-lg border px-3 text-sm">
          <option value="all">All statuses</option>
          {["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <AdminButton type="submit" variant="outline">Filter</AdminButton>
      </form>
      <div className="rounded-xl border bg-white">
        <AdminTable caption="Payments" columns={columns} rows={payments} getRowKey={(r) => r.id} empty={<EmptyState icon={CreditCard} title="No payments" description="Payments are created when customers pay online." />} />
      </div>
    </>
  );
}
