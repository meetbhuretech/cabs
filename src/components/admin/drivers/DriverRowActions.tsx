"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteDriverAction, toggleDriverActiveAction } from "@/app/admin/(panel)/drivers/actions";

export function DriverRowActions({ driverId, name, isActive, canManage }: { driverId: string; name: string; isActive: boolean; canManage: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  if (!canManage) return <Link href={`/admin/drivers/${driverId}/edit`} className="text-sm font-semibold text-[#0B5ED7]">View</Link>;
  return (
    <div className="flex flex-wrap justify-end gap-2 text-sm font-semibold">
      <Link href={`/admin/drivers/${driverId}/edit`} className="text-[#0B5ED7]">Edit</Link>
      <button type="button" disabled={pending} className="text-[#64748B]" onClick={() => startTransition(async () => { await toggleDriverActiveAction(driverId); router.refresh(); })}>{isActive ? "Deactivate" : "Activate"}</button>
      <button type="button" disabled={pending} className="text-[#DC2626]" onClick={() => startTransition(async () => { await deleteDriverAction(driverId); router.refresh(); })}>Delete</button>
    </div>
  );
}
