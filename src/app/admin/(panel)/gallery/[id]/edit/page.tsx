import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { GalleryItemForm } from "@/components/admin/gallery/GalleryItemForm";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import { deleteGalleryItemAction } from "@/app/admin/(panel)/gallery/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminGalleryItem } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Gallery Item" };

export default function Page({ params, searchParams }: PageProps<"/admin/gallery/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/gallery/[id]/edit">["params"]; searchParams: PageProps<"/admin/gallery/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const { id } = await params;
  const item = await getAdminGalleryItem(id);
  if (!item) notFound();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader
        title="Edit Gallery Item"
        backHref="/admin/gallery"
        backLabel="Back to gallery"
        actions={
          can(admin.role, "content:manage") ? (
            <AdminDeleteButton
              title="Delete this image?"
              description="The gallery item will be removed from the website."
              onDelete={deleteGalleryItemAction.bind(null, id)}
            />
          ) : undefined
        }
      />
      <GalleryItemForm mode="edit" item={item} notice={sp.saved === "1" ? "Saved." : undefined} />
    </>
  );
}
