import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { SiteSettingsForm } from "@/components/admin/settings/SiteSettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getContentSettings } from "@/lib/content";
import { can } from "@/lib/permissions";

export const metadata: Metadata = { title: "Settings" };

export default function Page({ searchParams }: PageProps<"/admin/settings">) {
  return <Suspense fallback={<LoadingState />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/settings">["searchParams"] }) {
  const admin = await requireAdmin();
  if (!can(admin.role, "settings:view")) return <AccessDenied />;
  const settings = await getContentSettings();
  const sp = await searchParams;
  const canManage = can(admin.role, "settings:manage");

  return (
    <>
      <AdminPageHeader title="Settings" description="Business contact details used across the website (via content cache when wired)." />
      {canManage ? (
        <SiteSettingsForm settings={settings} notice={sp.saved === "1" ? "Settings saved." : undefined} />
      ) : (
        <dl className="max-w-2xl space-y-3 rounded-xl border bg-white p-4 text-sm">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key}><dt className="font-semibold text-[#64748B]">{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
    </>
  );
}
