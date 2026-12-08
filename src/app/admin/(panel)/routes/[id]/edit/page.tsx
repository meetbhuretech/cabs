import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { RouteForm } from "@/components/admin/routes/RouteForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminRoute } from "@/lib/routes-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Route" };

export default function Page({ params, searchParams }: PageProps<"/admin/routes/[id]/edit">) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Inner params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/routes/[id]/edit">["params"]; searchParams: PageProps<"/admin/routes/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "routes:view")) return <AccessDenied />;
  const { id } = await params;
  const route = await getAdminRoute(id);
  if (!route) notFound();
  const sp = await searchParams;
  const notice = sp.created === "1" ? "Route created." : sp.saved === "1" ? "Saved." : undefined;
  return (
    <>
      <AdminPageHeader title="Edit Route" description={`${route.fromCity} → ${route.toCity}`} backHref="/admin/routes" backLabel="Back to routes" />
      <RouteForm mode="edit" route={route} notice={notice} />
    </>
  );
}
