import type { Metadata } from "next";
import type { InquiryStatus } from "@prisma/client";
import { Suspense } from "react";
import { Inbox } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EnquiryStatusSelect } from "@/components/admin/enquiries/EnquiryStatusSelect";
import { requireAdmin } from "@/lib/auth";
import { listAdminEnquiries } from "@/lib/enquiries-admin";
import { can } from "@/lib/permissions";
import type { AdminEnquiryListItem } from "@/lib/enquiries-admin";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page({ searchParams }: PageProps<"/admin/enquiries">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/enquiries">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "enquiries:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "all";
  const enquiries = await listAdminEnquiries({
    q,
    status: status === "all" ? "all" : (status as InquiryStatus),
  });
  const canManage = can(admin.role, "enquiries:manage");
  const columns: AdminTableColumn<AdminEnquiryListItem>[] = [
    { key: "name", header: "Contact", primary: true, cell: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "phone", header: "Phone", cell: (r) => r.phone },
    { key: "message", header: "Message", cell: (r) => <span className="line-clamp-2 max-w-md text-sm">{r.message}</span> },
    { key: "status", header: "Status", cell: (r) => canManage ? <EnquiryStatusSelect id={r.id} status={r.status} /> : <StatusBadge status={r.status} /> },
    { key: "date", header: "Received", cell: (r) => r.createdAt.toLocaleDateString("en-IN") },
  ];
  return (
    <>
      <AdminPageHeader title="Enquiries" description="Contact form submissions from the website." />
      <form method="get" className="mb-4 flex flex-wrap gap-2 rounded-xl border bg-white p-3">
        <input name="q" defaultValue={q} placeholder="Search" className="h-10 min-w-[12rem] flex-1 rounded-lg border px-3 text-sm" />
        <select name="status" defaultValue={status} className="h-10 rounded-lg border px-3 text-sm">
          <option value="all">All statuses</option>
          {["NEW", "IN_PROGRESS", "CLOSED"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <AdminButton type="submit" variant="outline">Filter</AdminButton>
      </form>
      <div className="rounded-xl border bg-white">
        <AdminTable caption="Enquiries" columns={columns} rows={enquiries} getRowKey={(r) => r.id} empty={<EmptyState icon={Inbox} title="No enquiries" description="New contact messages appear here." />} />
      </div>
    </>
  );
}
