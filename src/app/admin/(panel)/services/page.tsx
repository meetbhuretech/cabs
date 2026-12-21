import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ConciergeBell } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ServiceActiveToggle } from "@/components/admin/services/ServiceActiveToggle";
import { requireAdmin } from "@/lib/auth";
import { listAdminServiceContents } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";
import type { AdminServiceContentListItem } from "@/lib/cms-shared";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "Services" };

export default function Page() {
  return <Suspense fallback={<LoadingState />}><Content /></Suspense>;
}

async function Content() {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const services = await listAdminServiceContents();
  const canManage = can(admin.role, "content:manage");
  const columns: AdminTableColumn<AdminServiceContentListItem>[] = [
    { key: "title", header: "Service", primary: true, cell: (r) => <span className="font-semibold">{r.title}</span> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <Link href={`/admin/services/${r.id}/edit`} className="text-sm font-semibold text-[#0B5ED7]">
            {canManage ? "Edit" : "View"}
          </Link>
          {canManage ? <ServiceActiveToggle id={r.id} isActive={r.isActive} /> : null}
        </div>
      ),
    },
  ];
  return (
    <>
      <AdminPageHeader title="Services" description="Marketing copy for each service page." />
      <div className="min-w-0">
        <AdminTable caption="Services" columns={columns} rows={services} getRowKey={(r) => r.id} empty={<EmptyState icon={ConciergeBell} title="No services" description="Defaults are seeded on first load." />} />
      </div>
    </>
  );
}
