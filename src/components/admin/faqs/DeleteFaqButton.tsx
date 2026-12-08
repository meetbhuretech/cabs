"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteFaqAction } from "@/app/admin/(panel)/faqs/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export function DeleteFaqButton({ id }: { id: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <AdminButton type="button" variant="danger" onClick={() => setOpen(true)}>Delete</AdminButton>
      <ConfirmDialog open={open} title="Delete FAQ?" description="This cannot be undone." confirmLabel="Delete" tone="danger" pending={pending} onCancel={() => setOpen(false)} onConfirm={() => startTransition(async () => { await deleteFaqAction(id); router.refresh(); })} />
    </>
  );
}
