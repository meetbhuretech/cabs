import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { RoutesTable } from "@/components/admin/routes/RoutesTable";
import {
  adminFilterBarClass,
  adminFilterInputClass,
  adminFilterSelectClass,
} from "@/components/admin/shared/form-ui";
import { requireAdmin } from "@/lib/auth";
import { listAdminRoutes, type RouteStatusFilter } from "@/lib/routes-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Routes" };

export default function Page({ searchParams }: PageProps<"/admin/routes">) {
  return (
    <Suspense fallback={<LoadingState label="Loading routes…" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/routes">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "routes:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status: RouteStatusFilter = params.status === "active" || params.status === "inactive" ? params.status : "all";
  const popular = params.popular === "yes" || params.popular === "no" ? params.popular : "all";
  const routes = await listAdminRoutes({ q, status, popular });
  const canManage = can(admin.role, "routes:manage");

  return (
    <>
      <AdminPageHeader title="Routes" description="Intercity routes for estimates and marketing." actions={canManage ? <AdminButton href="/admin/routes/new" leftIcon={<Plus className="h-4 w-4" />}>Add Route</AdminButton> : undefined} />
      <form method="get" className={adminFilterBarClass}>
        <input name="q" defaultValue={q} placeholder="Search cities" className={adminFilterInputClass} />
        <select name="status" defaultValue={status} className={adminFilterSelectClass}><option value="all">All</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <select name="popular" defaultValue={popular} className={adminFilterSelectClass}><option value="all">Any popularity</option><option value="yes">Popular</option><option value="no">Not popular</option></select>
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Filter</AdminButton>
      </form>
      <div className="min-w-0">
        <RoutesTable routes={routes} canManage={canManage} />
      </div>
    </>
  );
}
