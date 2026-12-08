import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { DriverForm } from "@/components/admin/drivers/DriverForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminDriver } from "@/lib/drivers-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Driver" };

export default function Page({ params, searchParams }: PageProps<"/admin/drivers/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/drivers/[id]/edit">["params"]; searchParams: PageProps<"/admin/drivers/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "drivers:view")) return <AccessDenied />;
  const { id } = await params;
  const driver = await getAdminDriver(id);
  if (!driver) notFound();
  const sp = await searchParams;
  const notice = sp.saved === "1" ? "Saved." : sp.created === "1" ? "Created." : undefined;
  return (<><AdminPageHeader title="Edit Driver" description={driver.name} backHref="/admin/drivers" backLabel="Back to drivers" /><DriverForm mode="edit" driver={driver} notice={notice} /></>);
}
