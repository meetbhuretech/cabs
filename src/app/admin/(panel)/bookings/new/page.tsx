import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { BookingForm } from "@/components/admin/bookings/BookingForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { listAdminVehicles } from "@/lib/vehicles-admin";

export const metadata: Metadata = { title: "Add Booking" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const admin = await requireAdmin();
  if (!can(admin.role, "bookings:manage")) return <AccessDenied />;
  const vehicles = await listAdminVehicles({ status: "active" });
  return (
    <>
      <AdminPageHeader
        title="Add Booking"
        description="Create a confirmed ride. The customer does not need to pay online."
        backHref="/admin/bookings"
        backLabel="Back to bookings"
      />
      <BookingForm
        vehicles={vehicles.map((vehicle) => ({
          id: vehicle.id,
          name: vehicle.name,
          seats: vehicle.seats,
        }))}
      />
    </>
  );
}
