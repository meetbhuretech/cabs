import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Tags } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CategoryActiveToggle } from "@/components/admin/fleet-categories/CategoryActiveToggle";
import { requireAdmin } from "@/lib/auth";
import { listAdminFleetCategories } from "@/lib/fleet-categories-admin";
import { can } from "@/lib/permissions";
import { formatVehicleCategory } from "@/lib/vehicles-shared";
import type { AdminTableColumn } from "@/types/admin";
import type { AdminFleetCategoryListItem } from "@/lib/fleet-categories-admin";

export const metadata: Metadata = { title: "Vehicle Categories" };

export default function Page() {
  return <Suspense fallback={<LoadingState />}><Content /></Suspense>;
}

async function Content() {
  const admin = await requireAdmin();
  if (!can(admin.role, "vehicleCategories:view")) return <AccessDenied />;
  const categories = await listAdminFleetCategories();
  const canManage = can(admin.role, "vehicleCategories:manage");
  const columns: AdminTableColumn<AdminFleetCategoryListItem>[] = [
    { key: "label", header: "Category", primary: true, cell: (r) => <span className="font-semibold">{r.label}</span> },
    { key: "key", header: "Key", cell: (r) => formatVehicleCategory(r.key) },
    { key: "order", header: "Order", align: "right", cell: (r) => r.sortOrder },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <Link href={`/admin/vehicle-categories/${r.id}/edit`} className="text-sm font-semibold text-[#0B5ED7]">
            {canManage ? "Edit" : "View"}
          </Link>
          {canManage ? <CategoryActiveToggle id={r.id} isActive={r.isActive} /> : null}
        </div>
      ),
    },
  ];
  return (
    <>
      <AdminPageHeader title="Vehicle Categories" description="Labels and descriptions for fleet category groupings." />
      <div className="min-w-0">
        <AdminTable caption="Fleet categories" columns={columns} rows={categories} getRowKey={(r) => r.id} empty={<EmptyState icon={Tags} title="No categories" description="Defaults are created automatically on first visit." />} />
      </div>
    </>
  );
}
