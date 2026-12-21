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
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import {
  adminFilterBarClass,
  adminFilterInputClass,
  adminFilterSelectClass,
} from "@/components/admin/shared/form-ui";
import { getStatusLabel } from "@/lib/admin-status";
import { deleteEnquiryAction } from "@/app/admin/(panel)/enquiries/actions";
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
    {
      key: "actions",
      header: "",
      cell: (r) =>
        canManage ? (
          <AdminDeleteButton
            title="Delete this enquiry?"
            description="The contact message will be removed permanently."
            buttonLabel="Delete"
            size="sm"
            variant="ghost"
            onDelete={deleteEnquiryAction.bind(null, r.id)}
          />
        ) : null,
    },
  ];
  return (
    <>
      <AdminPageHeader title="Enquiries" description="Contact form submissions from the website." />
      <form method="get" className={adminFilterBarClass}>
        <input name="q" defaultValue={q} placeholder="Search" className={adminFilterInputClass} />
        <select name="status" defaultValue={status} className={adminFilterSelectClass}>
          <option value="all">All statuses</option>
          {["NEW", "IN_PROGRESS", "CLOSED"].map((s) => (
            <option key={s} value={s}>{getStatusLabel(s)}</option>
          ))}
        </select>
        <AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Filter</AdminButton>
      </form>
      <div className="min-w-0">
        <AdminTable caption="Enquiries" columns={columns} rows={enquiries} getRowKey={(r) => r.id} empty={<EmptyState icon={Inbox} title="No enquiries" description="New contact messages appear here." />} />
      </div>
    </>
  );
}
