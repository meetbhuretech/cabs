import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Hammer } from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { LoadingState } from "@/components/admin/LoadingState";
import { RESERVED_MODULE_SEGMENTS } from "@/config/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Coming soon",
};

/**
 * Placeholder for admin modules that are reserved in the architecture but not
 * built yet. A real page added at e.g. `(panel)/bookings/page.tsx` automatically
 * takes precedence over this catch-all.
 */
export function generateStaticParams() {
  return [...RESERVED_MODULE_SEGMENTS.keys()].map((segment) => ({
    segments: [segment],
  }));
}

export default function AdminModulePlaceholderPage({
  params,
}: PageProps<"/admin/[...segments]">) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Placeholder params={params} />
    </Suspense>
  );
}

async function Placeholder({
  params,
}: {
  params: PageProps<"/admin/[...segments]">["params"];
}) {
  const { segments } = await params;
  const reserved = RESERVED_MODULE_SEGMENTS.get(segments[0]);
  if (!reserved) notFound();

  const admin = await requireAdmin();
  if (!can(admin.role, reserved.permission)) return <AccessDenied />;

  return (
    <>
      <AdminPageHeader title={reserved.title} />
      <div className="rounded-xl border border-slate-200 bg-white">
        <EmptyState
          icon={Hammer}
          title={`${reserved.title} is coming soon`}
          description="This section is part of the admin architecture and will be available in an upcoming release."
        />
      </div>
    </>
  );
}
