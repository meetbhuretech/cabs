import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { TestimonialForm } from "@/components/admin/testimonials/TestimonialForm";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import { deleteTestimonialAction } from "@/app/admin/(panel)/testimonials/actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminTestimonial } from "@/lib/cms-admin";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit Testimonial" };

export default function Page({ params, searchParams }: PageProps<"/admin/testimonials/[id]/edit">) {
  return <Suspense fallback={<LoadingState />}><Inner params={params} searchParams={searchParams} /></Suspense>;
}

async function Inner({ params, searchParams }: { params: PageProps<"/admin/testimonials/[id]/edit">["params"]; searchParams: PageProps<"/admin/testimonials/[id]/edit">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:view")) return <AccessDenied />;
  const { id } = await params;
  const item = await getAdminTestimonial(id);
  if (!item) notFound();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader
        title="Edit Testimonial"
        backHref="/admin/testimonials"
        backLabel="Back to testimonials"
        actions={
          can(admin.role, "content:manage") ? (
            <AdminDeleteButton
              title="Delete this testimonial?"
              description="The quote will be removed from the website."
              onDelete={deleteTestimonialAction.bind(null, id)}
            />
          ) : undefined
        }
      />
      <TestimonialForm mode="edit" item={item} notice={sp.saved === "1" ? "Saved." : undefined} />
    </>
  );
}
