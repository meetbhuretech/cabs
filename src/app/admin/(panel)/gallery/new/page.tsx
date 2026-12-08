import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { GalleryItemForm } from "@/components/admin/gallery/GalleryItemForm";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Add Gallery Item" };

export default function Page() {
  return <Suspense fallback={<LoadingState />}><Inner /></Suspense>;
}

async function Inner() {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:manage")) return <AccessDenied />;
  return (<><AdminPageHeader title="Add Gallery Item" backHref="/admin/gallery" backLabel="Back to gallery" /><GalleryItemForm mode="create" /></>);
}
