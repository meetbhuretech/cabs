"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { AdminButton } from "./AdminButton";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` for destructive actions (delete, deactivate). */
  tone?: "danger" | "primary";
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  pending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={pending ? () => {} : onCancel} title={title}>
      <div className="flex gap-3">
        {tone === "danger" && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
            <AlertTriangle className="h-5 w-5" aria-hidden />
          </span>
        )}
        {description && (
          <p className="text-sm leading-relaxed text-[#64748B]">{description}</p>
        )}
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <AdminButton variant="outline" onClick={onCancel} disabled={pending}>
          {cancelLabel}
        </AdminButton>
        <AdminButton
          variant={tone === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          loading={pending}
        >
          {confirmLabel}
        </AdminButton>
      </div>
    </Modal>
  );
}
