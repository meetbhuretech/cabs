"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { AdminButton } from "@/components/admin/AdminButton";
import { EmptyState } from "@/components/admin/EmptyState";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin-error]", error);
  }, [error]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        description="We could not load this page. Please try again."
        action={<AdminButton onClick={reset}>Try again</AdminButton>}
      />
    </div>
  );
}
