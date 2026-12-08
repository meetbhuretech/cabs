import { ShieldAlert } from "lucide-react";
import { AdminButton } from "./AdminButton";
import { EmptyState } from "./EmptyState";

export function AccessDenied() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <EmptyState
        icon={ShieldAlert}
        title="You don't have access to this page"
        description="Your role does not include permission to view this section. Contact an administrator if you need access."
        action={
          <AdminButton href="/admin/dashboard" variant="outline">
            Back to dashboard
          </AdminButton>
        }
      />
    </div>
  );
}
