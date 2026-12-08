import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { FaqForm } from "@/components/admin/faqs/FaqForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminFaq } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";
import { DeleteFaqButton } from "@/components/admin/faqs/DeleteFaqButton";

export const metadata: Metadata = { title: "Edit FAQ" };

export default function Page({ params, searchParams }: PageProps<"/admin/faqs/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/faqs/[id]/edit">["params"]; searchParams: PageProps<"/admin/faqs/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const { id } = await params;
  const faq = await getAdminFaq(id);
  if (!faq) notFound();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader
        title="Edit FAQ"
        backHref="/admin/faqs"
        backLabel="Back to FAQs"
        actions={can(admin.role, "content:manage") ? <DeleteFaqButton id={id} /> : undefined}
      />
      <FaqForm mode="edit" faq={faq} notice={sp.saved === "1" ? "Saved." : sp.created === "1" ? "Created." : undefined} />
    </>
  );
}
