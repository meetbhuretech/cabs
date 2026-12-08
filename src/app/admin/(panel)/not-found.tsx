import { FileQuestion } from "lucide-react";
import { AdminButton } from "@/components/admin/AdminButton";
import { EmptyState } from "@/components/admin/EmptyState";

export default function AdminNotFound() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <EmptyState
        icon={FileQuestion}
        title="Page not found"
        description="This admin page does not exist."
        action={
          <AdminButton href="/admin/dashboard" variant="outline">
            Back to dashboard
          </AdminButton>
        }
      />
    </div>
  );
}
