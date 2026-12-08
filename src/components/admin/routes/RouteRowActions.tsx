"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteRouteAction, toggleRouteActiveAction } from "@/app/admin/(panel)/routes/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export function RouteRowActions({ routeId, label, isActive, canManage }: { routeId: string; label: string; isActive: boolean; canManage: boolean }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  if (!canManage) {
    return <Link href={`/admin/routes/${routeId}/edit`} className="text-sm font-semibold text-[#0B5ED7]">View</Link>;
  }
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Link href={`/admin/routes/${routeId}/edit`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B5ED7]"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
      <button type="button" className="text-sm font-semibold text-[#64748B]" disabled={pending} onClick={() => startTransition(async () => { await toggleRouteActiveAction(routeId); router.refresh(); })}>
        {isActive ? "Deactivate" : "Activate"}
      </button>
      <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-[#DC2626]" onClick={() => setConfirm(true)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
      <ConfirmDialog open={confirm} title={`Delete ${label}?`} description="Permanent deletion." confirmLabel="Delete" tone="danger" pending={pending} onCancel={() => setConfirm(false)} onConfirm={() => startTransition(async () => { await deleteRouteAction(routeId); router.refresh(); })} />
    </div>
  );
}
