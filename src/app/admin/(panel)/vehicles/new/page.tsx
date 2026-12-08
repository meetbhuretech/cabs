import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { VehicleForm } from "@/components/admin/vehicles/VehicleForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Add Vehicle",
};

export default function AdminNewVehiclePage() {
  return (
    <Suspense fallback={<LoadingState label="Loading form…" />}>
      <NewVehicleContent />
    </Suspense>
  );
}

async function NewVehicleContent() {
  const admin = await requireAdmin();
  if (!can(admin.role, "vehicles:manage")) return <AccessDenied />;

  return (
    <>
      <AdminPageHeader
        title="Add Vehicle"
        description="Create a new bookable vehicle for the fleet."
        backHref="/admin/vehicles"
        backLabel="Back to vehicles"
      />
      <VehicleForm mode="create" />
    </>
  );
}
