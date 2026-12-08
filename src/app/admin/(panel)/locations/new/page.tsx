import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { LocationForm } from "@/components/admin/locations/LocationForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Add Location" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingState label="Loading form…" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const admin = await requireAdmin();
  if (!can(admin.role, "locations:manage")) return <AccessDenied />;
  return (
    <>
      <AdminPageHeader title="Add Location" description="Create a new pickup or destination place." backHref="/admin/locations" backLabel="Back to locations" />
      <LocationForm mode="create" />
    </>
  );
}
