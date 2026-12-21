import type { Metadata } from "next";
import type { LocationType } from "@prisma/client";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { LocationsTable } from "@/components/admin/locations/LocationsTable";
import { requireAdmin } from "@/lib/auth";
import {
  adminFilterBarClass,
  adminFilterSelectClass,
} from "@/components/admin/shared/form-ui";
import {
  listAdminLocations,
  LOCATION_TYPE_OPTIONS,
  type LocationStatusFilter,
} from "@/lib/locations-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Locations" };

export default function AdminLocationsPage({
  searchParams,
}: PageProps<"/admin/locations">) {
  return (
    <Suspense fallback={<LoadingState label="Loading locations…" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({
  searchParams,
}: {
  searchParams: PageProps<"/admin/locations">["searchParams"];
}) {
  const admin = await requireAdmin();
  if (!can(admin.role, "locations:view")) return <AccessDenied />;

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const rawType = typeof params.type === "string" ? params.type : "all";
  const rawStatus = typeof params.status === "string" ? params.status : "all";

  const types = new Set(LOCATION_TYPE_OPTIONS.map((o) => o.value));
  const type =
    rawType === "all" || types.has(rawType as LocationType)
      ? (rawType as LocationType | "all")
      : "all";
  const status: LocationStatusFilter =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "all";

  const locations = await listAdminLocations({ q, type, status });
  const canManage = can(admin.role, "locations:manage");

  return (
    <>
      <AdminPageHeader
        title="Locations"
        description="Manage pickup areas and popular places shown on the website."
        actions={
          canManage ? (
            <AdminButton href="/admin/locations/new" leftIcon={<Plus className="h-4 w-4" />}>
              Add Location
            </AdminButton>
          ) : undefined
        }
      />
      <form method="get" className={adminFilterBarClass}>
        <label className="relative min-w-0 w-full sm:min-w-[12rem] sm:flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input name="q" defaultValue={q} placeholder="Search name or city" className="h-10 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm" />
        </label>
        <select name="type" defaultValue={type} className={adminFilterSelectClass}>
          <option value="all">All types</option>
          {LOCATION_TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select name="status" defaultValue={status} className={adminFilterSelectClass}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Filter</AdminButton>
      </form>
      <div className="min-w-0">
        <LocationsTable locations={locations} canManage={canManage} />
      </div>
    </>
  );
}
