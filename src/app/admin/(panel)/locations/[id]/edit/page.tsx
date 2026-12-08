import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { LocationForm } from "@/components/admin/locations/LocationForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminLocation } from "@/lib/locations-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Location" };

export default function Page({
  params,
  searchParams,
}: PageProps<"/admin/locations/[id]/edit">) {
  return (
    <Suspense fallback={<LoadingState label="Loading location…" />}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/locations/[id]/edit">["params"];
  searchParams: PageProps<"/admin/locations/[id]/edit">["searchParams"];
}) {
  const admin = await requireAdmin();
  if (!can(admin.role, "locations:view")) return <AccessDenied />;

  const { id } = await params;
  const location = await getAdminLocation(id);
  if (!location) notFound();

  const sp = await searchParams;
  const notice = sp.created === "1" ? "Location created." : sp.saved === "1" ? "Changes saved." : undefined;

  return (
    <>
      <AdminPageHeader title="Edit Location" description={location.name} backHref="/admin/locations" backLabel="Back to locations" />
      <LocationForm mode="edit" location={location} notice={notice} />
    </>
  );
}
