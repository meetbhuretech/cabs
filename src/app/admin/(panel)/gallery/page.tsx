import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Image as ImageIcon, Plus } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { deleteGalleryItemAction } from "@/app/admin/(panel)/gallery/actions";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import {
  adminFilterBarClass,
  adminFilterInputClass,
} from "@/components/admin/shared/form-ui";
import { requireAdmin } from "@/lib/auth";
import { listAdminGalleryItems } from "@/lib/cms-admin";
import type { AdminGalleryListItem } from "@/lib/cms-shared";
import { can } from "@/lib/permissions";
import type { AdminTableColumn } from "@/types/admin";

export const metadata: Metadata = { title: "Gallery" };

export default function Page({ searchParams }: PageProps<"/admin/gallery">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/gallery">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const q = typeof (await searchParams).q === "string" ? (await searchParams).q as string : "";
  const items = await listAdminGalleryItems(q);
  const canManage = can(admin.role, "content:manage");
  const columns: AdminTableColumn<AdminGalleryListItem>[] = [
    {
      key: "label",
      header: "Item",
      primary: true,
      cell: (r) => (
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-16 overflow-hidden rounded bg-slate-100">
            <Image src={r.imageUrl} alt="" fill className="object-cover" sizes="64px" />
          </div>
          <span className="font-semibold">{r.label}</span>
        </div>
      ),
    },
    { key: "aspect", header: "Aspect", cell: (r) => r.aspect },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <div className="flex items-center justify-end gap-3">
          <Link href={`/admin/gallery/${r.id}/edit`} className="text-sm font-semibold text-[#0B5ED7]">
            {canManage ? "Edit" : "View"}
          </Link>
          {canManage ? (
            <AdminDeleteButton
              title="Delete this image?"
              description="The gallery item will be removed from the website."
              buttonLabel="Delete"
              size="sm"
              variant="ghost"
              onDelete={deleteGalleryItemAction.bind(null, r.id)}
            />
          ) : null}
        </div>
      ),
    },
  ];
  return (
    <>
      <AdminPageHeader title="Gallery" actions={canManage ? <AdminButton href="/admin/gallery/new" leftIcon={<Plus className="h-4 w-4" />}>Add image</AdminButton> : undefined} />
      <form method="get" className={adminFilterBarClass}><input name="q" defaultValue={q} placeholder="Search label" className={adminFilterInputClass} /><AdminButton type="submit" variant="outline" className="w-full sm:w-auto">Search</AdminButton></form>
      <div className="min-w-0">
        <AdminTable caption="Gallery" columns={columns} rows={items} getRowKey={(r) => r.id} empty={<EmptyState icon={ImageIcon} title="No gallery items" description="Upload photos for the homepage gallery." action={canManage ? <Link href="/admin/gallery/new" className="text-sm font-semibold text-[#0B5ED7]">Add image</Link> : undefined} />} />
      </div>
    </>
  );
}
