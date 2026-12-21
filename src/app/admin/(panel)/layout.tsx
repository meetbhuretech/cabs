import { Suspense, type ReactNode } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { LoadingState } from "@/components/admin/LoadingState";
import { requireAdmin } from "@/lib/auth";

/** Session cookies cannot be read during static generation. */
export const dynamic = "force-dynamic";

/**
 * Authenticated admin shell. Reading the session needs the request, so it
 * streams in behind Suspense (required with Cache Components).
 */
export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingState fullScreen label="Loading admin…" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return <AdminLayout admin={admin}>{children}</AdminLayout>;
}
