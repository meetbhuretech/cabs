import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { DriverForm } from "@/components/admin/drivers/DriverForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Add Driver" };

export default function Page() {
  return <Suspense fallback={<LoadingState />}><Inner /></Suspense>;
}

async function Inner() {
  const admin = await requireAdmin();
  if (!can(admin.role, "drivers:manage")) return <AccessDenied />;
  return (<><AdminPageHeader title="Add Driver" backHref="/admin/drivers" backLabel="Back to drivers" /><DriverForm mode="create" /></>);
}
