import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageSquareQuote, Plus } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { deleteTestimonialAction } from "@/app/admin/(panel)/testimonials/actions";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import {
  adminFilterBarClass,
  adminFilterInputClass,
} from "@/components/admin/shared/form-ui";
import { requireAdmin } from "@/lib/auth";
import { listAdminTestimonials } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";
import type { AdminTestimonialListItem } from "@/lib/cms-shared";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "Testimonials" };

export default function Page({ searchParams }: PageProps<"/admin/testimonials">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/testimonials">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const q = typeof (await searchParams).q === "string" ? (await searchParams).q as string : "";
  const items = await listAdminTestimonials(q);
  const canManage = can(admin.role, "content:manage");
  const columns: AdminTableColumn<AdminTestimonialListItem>[] = [
    { key: "name", header: "Name", primary: true, cell: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "loc", header: "Location", cell: (r) => r.location },
    { key: "rating", header: "Rating", align: "right", cell: (r) => r.rating },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <div className="flex items-center justify-end gap-3">
          <Link href={`/admin/testimonials/${r.id}/edit`} className="text-sm font-semibold text-[#0B5ED7]">
            {canManage ? "Edit" : "View"}
          </Link>
          {canManage ? (
            <AdminDeleteButton
              title="Delete this testimonial?"
              description="The quote will be removed from the website."
              buttonLabel="Delete"
              size="sm"
              variant="ghost"
              onDelete={deleteTestimonialAction.bind(null, r.id)}
            />
          ) : null}
        </div>
      ),
    },
  ];
  return (
    <>
      <AdminPageHeader title="Testimonials" actions={canManage ? <AdminButton href="/admin/testimonials/new" leftIcon={<Plus className="h-4 w-4" />}>Add</AdminButton> : undefined} />
      <form method="get" className={adminFilterBarClass}><input name="q" defaultValue={q} className={adminFilterInputClass} placeholder="Search" /><AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Search</AdminButton></form>
      <div className="min-w-0">
        <AdminTable caption="Testimonials" columns={columns} rows={items} getRowKey={(r) => r.id} empty={<EmptyState icon={MessageSquareQuote} title="No testimonials" description="Add customer quotes for the homepage." />} />
      </div>
    </>
  );
}
