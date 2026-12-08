import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { RouteForm } from "@/components/admin/routes/RouteForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Add Route" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Inner />
    </Suspense>
  );
}

async function Inner() {
  const admin = await requireAdmin();
  if (!can(admin.role, "routes:manage")) return <AccessDenied />;
  return (
    <>
      <AdminPageHeader title="Add Route" backHref="/admin/routes" backLabel="Back to routes" />
      <RouteForm mode="create" />
    </>
  );
}
