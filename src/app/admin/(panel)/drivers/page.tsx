import type { Metadata } from "next";
import type { DriverStatus } from "@prisma/client";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { DriversTable } from "@/components/admin/drivers/DriversTable";
import {
  adminFilterBarClass,
  adminFilterInputClass,
  adminFilterSelectClass,
} from "@/components/admin/shared/form-ui";
import { requireAdmin } from "@/lib/auth";
import { DRIVER_STATUS_OPTIONS, listAdminDrivers, type DriverStatusFilter } from "@/lib/drivers-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Drivers" };

export default function Page({ searchParams }: PageProps<"/admin/drivers">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/drivers">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "drivers:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status: DriverStatusFilter = params.status === "active" || params.status === "inactive" ? params.status : "all";
  const raw = typeof params.driverStatus === "string" ? params.driverStatus : "all";
  const driverStatus = DRIVER_STATUS_OPTIONS.some((o) => o.value === raw) ? (raw as DriverStatus) : "all";
  const drivers = await listAdminDrivers({ q, status, driverStatus: driverStatus === "all" ? "all" : driverStatus });
  const canManage = can(admin.role, "drivers:manage");
  return (
    <>
      <AdminPageHeader title="Drivers" description="Internal driver roster." actions={canManage ? <AdminButton href="/admin/drivers/new" leftIcon={<Plus className="h-4 w-4" />}>Add Driver</AdminButton> : undefined} />
      <form method="get" className={adminFilterBarClass}>
        <input name="q" defaultValue={q} placeholder="Search" className={adminFilterInputClass} />
        <select name="status" defaultValue={status} className={adminFilterSelectClass}><option value="all">All active flags</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <select name="driverStatus" defaultValue={driverStatus} className={adminFilterSelectClass}><option value="all">All statuses</option>{DRIVER_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Filter</AdminButton>
      </form>
      <div className="min-w-0">
        <DriversTable drivers={drivers} canManage={canManage} />
      </div>
    </>
  );
}
