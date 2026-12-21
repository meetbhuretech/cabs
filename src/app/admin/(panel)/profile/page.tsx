import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LoadingState } from "@/components/admin/LoadingState";
import { ProfileForm } from "@/components/admin/profile/ProfileForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile" };

export default function Page({ searchParams }: PageProps<"/admin/profile">) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({
  searchParams,
}: {
  searchParams: PageProps<"/admin/profile">["searchParams"];
}) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader
        title="Profile"
        description="Update your display name or password."
      />
      <ProfileForm
        name={admin.name}
        email={admin.email}
        notice={sp.saved === "1" ? "Profile saved." : undefined}
      />
    </>
  );
}
