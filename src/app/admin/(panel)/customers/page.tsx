import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import {
  adminFilterBarClass,
  adminFilterInputClass,
} from "@/components/admin/shared/form-ui";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { requireAdmin } from "@/lib/auth";
import { listAdminCustomers } from "@/lib/customers-admin";
import { formatCalendarDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import type { AdminTableColumn } from "@/types/admin";
import type { AdminCustomerListItem } from "@/lib/customers-admin";

export const metadata: Metadata = { title: "Customers" };

export default function Page({ searchParams }: PageProps<"/admin/customers">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/customers">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "customers:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const customers = await listAdminCustomers({ q });
  const columns: AdminTableColumn<AdminCustomerListItem>[] = [
    {
      key: "name",
      header: "Customer",
      primary: true,
      cell: (r) => (
        <Link
          href={`/admin/bookings?q=${encodeURIComponent(r.email)}`}
          className="font-semibold text-[#0B5ED7] hover:underline"
        >
          {r.name}
        </Link>
      ),
    },
    { key: "email", header: "Email", cell: (r) => r.email },
    { key: "phone", header: "Phone", cell: (r) => r.phone },
    { key: "count", header: "Bookings", align: "right", cell: (r) => r.bookingCount },
    { key: "last", header: "Last booking", cell: (r) => formatCalendarDate(r.lastBookingAt) },
  ];
  return (
    <>
      <AdminPageHeader title="Customers" description="Distinct customers derived from booking emails." />
      <form method="get" className={adminFilterBarClass}>
        <input name="q" defaultValue={q} placeholder="Search name, email or phone" className={adminFilterInputClass} />
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Search</AdminButton>
      </form>
      <div className="min-w-0">
        <AdminTable caption="Customers" columns={columns} rows={customers} getRowKey={(r) => r.email} empty={<EmptyState icon={Users} title="No customers yet" description="Customers appear after the first booking." />} />
      </div>
    </>
  );
}
