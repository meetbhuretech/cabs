import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { ServiceContentForm } from "@/components/admin/services/ServiceContentForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminServiceContent } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Service" };

export default function Page({ params, searchParams }: PageProps<"/admin/services/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/services/[id]/edit">["params"]; searchParams: PageProps<"/admin/services/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const { id } = await params;
  const service = await getAdminServiceContent(id);
  if (!service) notFound();
  const sp = await searchParams;
  return (<><AdminPageHeader title="Edit Service" description={service.title} backHref="/admin/services" backLabel="Back to services" /><ServiceContentForm service={service} notice={sp.saved === "1" ? "Saved." : undefined} /></>);
}
