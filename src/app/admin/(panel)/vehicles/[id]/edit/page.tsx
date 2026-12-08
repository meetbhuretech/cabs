import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { VehicleForm } from "@/components/admin/vehicles/VehicleForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getAdminVehicleById } from "@/lib/vehicles-admin";

export const metadata: Metadata = {
  title: "Edit Vehicle",
};

export default function AdminEditVehiclePage({
  params,
  searchParams,
}: PageProps<"/admin/vehicles/[id]/edit">) {
  return (
    <Suspense fallback={<LoadingState label="Loading vehicle…" />}>
      <EditVehicleContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditVehicleContent({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/vehicles/[id]/edit">["params"];
  searchParams: PageProps<"/admin/vehicles/[id]/edit">["searchParams"];
}) {
  const admin = await requireAdmin();
  if (!can(admin.role, "vehicles:view")) return <AccessDenied />;

  const { id } = await params;
  const vehicle = await getAdminVehicleById(id);
  if (!vehicle) notFound();

  const query = await searchParams;
  const canManage = can(admin.role, "vehicles:manage");
  const notice =
    query.created === "1"
      ? "Vehicle created successfully."
      : query.saved === "1"
        ? "Changes saved."
        : undefined;

  return (
    <>
      <AdminPageHeader
        title={canManage ? "Edit Vehicle" : "Vehicle details"}
        description={vehicle.name}
        backHref="/admin/vehicles"
        backLabel="Back to vehicles"
      />
      {canManage ? (
        <VehicleForm mode="edit" vehicle={vehicle} notice={notice} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-[#0F172A]">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-[#64748B]">Name</dt>
              <dd className="font-semibold">{vehicle.name}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Category</dt>
              <dd className="font-semibold">{vehicle.category}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Price / km</dt>
              <dd className="font-semibold">₹{vehicle.pricePerKm}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[#64748B]">Description</dt>
              <dd className="mt-1">{vehicle.description}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[#64748B]">
            You have view-only access. Ask an admin to make changes.
          </p>
        </div>
      )}
    </>
  );
}
