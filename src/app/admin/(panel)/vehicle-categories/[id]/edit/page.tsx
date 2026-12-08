import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { FleetCategoryForm } from "@/components/admin/fleet-categories/FleetCategoryForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminFleetCategory } from "@/lib/fleet-categories-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Category" };

export default function Page({ params, searchParams }: PageProps<"/admin/vehicle-categories/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/vehicle-categories/[id]/edit">["params"]; searchParams: PageProps<"/admin/vehicle-categories/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "vehicleCategories:view")) return <AccessDenied />;
  const { id } = await params;
  const category = await getAdminFleetCategory(id);
  if (!category) notFound();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader title="Edit Category" description={category.label} backHref="/admin/vehicle-categories" backLabel="Back to categories" />
      <FleetCategoryForm category={category} notice={sp.saved === "1" ? "Saved." : undefined} />
    </>
  );
}
