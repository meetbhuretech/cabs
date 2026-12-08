import type { Metadata } from "next";
import type { VehicleCategory } from "@prisma/client";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { VehiclesTable } from "@/components/admin/vehicles/VehiclesTable";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";
import {
  listAdminVehicles,
  VEHICLE_CATEGORY_OPTIONS,
  type VehicleStatusFilter,
} from "@/lib/vehicles-admin";

export const metadata: Metadata = {
  title: "Vehicles",
};

const CATEGORIES = new Set(VEHICLE_CATEGORY_OPTIONS.map((item) => item.value));
const STATUSES = new Set<VehicleStatusFilter>(["all", "active", "inactive"]);

export default function AdminVehiclesPage({
  searchParams,
}: PageProps<"/admin/vehicles">) {
  return (
    <Suspense fallback={<LoadingState label="Loading vehicles…" />}>
      <VehiclesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VehiclesContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/vehicles">["searchParams"];
}) {
  const admin = await requireAdmin();
  if (!can(admin.role, "vehicles:view")) return <AccessDenied />;

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const rawCategory = typeof params.category === "string" ? params.category : "all";
  const rawStatus = typeof params.status === "string" ? params.status : "all";

  const category =
    rawCategory === "all" || CATEGORIES.has(rawCategory as VehicleCategory)
      ? (rawCategory as VehicleCategory | "all")
      : "all";
  const status = STATUSES.has(rawStatus as VehicleStatusFilter)
    ? (rawStatus as VehicleStatusFilter)
    : "all";

  const vehicles = await listAdminVehicles({ q, category, status });
  const canManage = can(admin.role, "vehicles:manage");

  return (
    <>
      <AdminPageHeader
        title="Vehicles"
        description="Manage the fleet for /cabs and the homepage Popular vehicles section. Mark vehicles as Popular to show them on the homepage; if none are marked, the site shows default cards."
        actions={
          canManage ? (
            <AdminButton
              href="/admin/vehicles/new"
              leftIcon={<Plus className="h-4 w-4" aria-hidden />}
            >
              Add Vehicle
            </AdminButton>
          ) : undefined
        }
      />

      <form
        method="get"
        className="mb-4 grid gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:p-4"
      >
        <label className="relative min-w-0">
          <span className="sr-only">Search vehicles</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]"
          />
        </label>
        <label className="min-w-0">
          <span className="sr-only">Category</span>
          <select
            name="category"
            defaultValue={category}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]"
          >
            <option value="all">All categories</option>
            {VEHICLE_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0">
          <span className="sr-only">Status</span>
          <select
            name="status"
            defaultValue={status}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <AdminButton type="submit" variant="outline" className="sm:w-auto">
          Filter
        </AdminButton>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <VehiclesTable vehicles={vehicles} canManage={canManage} />
      </div>
    </>
  );
}
