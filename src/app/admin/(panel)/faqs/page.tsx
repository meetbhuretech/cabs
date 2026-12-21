import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleHelp, Plus } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { deleteFaqAction } from "@/app/admin/(panel)/faqs/actions";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import {
  adminFilterBarClass,
  adminFilterInputClass,
} from "@/components/admin/shared/form-ui";
import { requireAdmin } from "@/lib/auth";
import { listAdminFaqs } from "@/lib/cms-admin";
import type { AdminFaqListItem } from "@/lib/cms-shared";
import { can } from "@/lib/permissions";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "FAQs" };

export default function Page({ searchParams }: PageProps<"/admin/faqs">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/faqs">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const faqs = await listAdminFaqs(q);
  const canManage = can(admin.role, "content:manage");
  const columns: AdminTableColumn<AdminFaqListItem>[] = [
    { key: "q", header: "Question", primary: true, cell: (r) => <span className="font-semibold">{r.question}</span> },
    { key: "cat", header: "Category", cell: (r) => r.category },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <div className="flex items-center justify-end gap-3">
          <Link href={`/admin/faqs/${r.id}/edit`} className="text-sm font-semibold text-[#0B5ED7]">
            {canManage ? "Edit" : "View"}
          </Link>
          {canManage ? (
            <AdminDeleteButton
              title="Delete this FAQ?"
              description="The question will be removed from the website."
              buttonLabel="Delete"
              size="sm"
              variant="ghost"
              onDelete={deleteFaqAction.bind(null, r.id)}
            />
          ) : null}
        </div>
      ),
    },
  ];
  return (
    <>
      <AdminPageHeader title="FAQs" description="Website frequently asked questions." actions={canManage ? <AdminButton href="/admin/faqs/new" leftIcon={<Plus className="h-4 w-4" />}>Add FAQ</AdminButton> : undefined} />
      <form method="get" className={adminFilterBarClass}><input name="q" defaultValue={q} placeholder="Search" className={adminFilterInputClass} /><AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Search</AdminButton></form>
      <div className="min-w-0">
        <AdminTable caption="FAQs" columns={columns} rows={faqs} getRowKey={(r) => r.id} empty={<EmptyState icon={CircleHelp} title="No FAQs" description="Add FAQs or rely on static defaults until published." action={canManage ? <Link href="/admin/faqs/new" className="text-sm font-semibold text-[#0B5ED7]">Add FAQ</Link> : undefined} />} />
      </div>
    </>
  );
}
