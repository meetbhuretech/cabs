"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AdminButton } from "@/components/admin/AdminButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

type AdminDeleteButtonProps = {
  title: string;
  description: string;
  buttonLabel?: string;
  confirmLabel?: string;
  size?: "sm" | "md";
  variant?: "danger" | "ghost";
  onDelete: () => Promise<unknown>;
};

export function AdminDeleteButton({
  title,
  description,
  buttonLabel = "Delete",
  confirmLabel = "Delete",
  size = "md",
  variant = "danger",
  onDelete,
}: AdminDeleteButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <AdminButton
        type="button"
        variant={variant}
        size={size}
        className={variant === "ghost" ? "text-[#DC2626] hover:bg-red-50" : undefined}
        onClick={() => setOpen(true)}
      >
        {buttonLabel}
      </AdminButton>
      <ConfirmDialog
        open={open}
        title={title}
        description={error ?? description}
        confirmLabel={confirmLabel}
        tone="danger"
        pending={pending}
        onCancel={() => {
          if (pending) return;
          setOpen(false);
          setError(null);
        }}
        onConfirm={() =>
          startTransition(async () => {
            const result = await onDelete();
            if (
              result &&
              typeof result === "object" &&
              "ok" in result &&
              (result as { ok: boolean }).ok === false
            ) {
              setError(
                "error" in result && typeof result.error === "string"
                  ? result.error
                  : "Could not delete.",
              );
              return;
            }
            setOpen(false);
            router.refresh();
          })
        }
      />
    </>
  );
}
