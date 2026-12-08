"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Power, Trash2 } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { createPortal } from "react-dom";
import {
  deleteLocationAction,
  toggleLocationActiveAction,
} from "@/app/admin/(panel)/locations/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { cn } from "@/lib/utils";

export function LocationRowActions({
  locationId,
  locationName,
  isActive,
  canManage,
}: {
  locationId: string;
  locationName: string;
  isActive: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(
    null,
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) {
      setMenuPos(null);
      return;
    }

    function place() {
      const button = buttonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const menuWidth = 176;
      const menuHeight = 140;
      const gap = 6;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < menuHeight + gap;

      const top = openUp
        ? Math.max(8, rect.top - menuHeight - gap)
        : rect.bottom + gap;
      const left = Math.min(
        Math.max(8, rect.right - menuWidth),
        window.innerWidth - menuWidth - 8,
      );
      setMenuPos({ top, left });
    }

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!canManage) {
    return (
      <Link
        href={`/admin/locations/${locationId}/edit`}
        className="text-sm font-semibold text-[#0B5ED7] hover:underline"
      >
        View
      </Link>
    );
  }

  const menu =
    open &&
    menuPos &&
    createPortal(
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        style={{ top: menuPos.top, left: menuPos.left }}
        className="fixed z-[80] w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
      >
        <Link
          href={`/admin/locations/${locationId}/edit`}
          role="menuitem"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          onClick={() => setOpen(false)}
        >
          <Pencil className="h-4 w-4 text-[#64748B]" aria-hidden />
          Edit
        </Link>
        <button
          type="button"
          role="menuitem"
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          onClick={() => {
            setOpen(false);
            startTransition(async () => {
              const r = await toggleLocationActiveAction(locationId);
              if (!r.ok) setError(r.error);
              else router.refresh();
            });
          }}
        >
          <Power className="h-4 w-4 text-[#64748B]" aria-hidden />
          {isActive ? "Deactivate" : "Activate"}
        </button>
        <button
          type="button"
          role="menuitem"
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50",
          )}
          onClick={() => {
            setOpen(false);
            setConfirmDelete(true);
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Delete
        </button>
      </div>,
      document.body,
    );

  return (
    <div className="relative inline-flex flex-col items-end">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none disabled:opacity-60"
        aria-label={`Actions for ${locationName}`}
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden />
      </button>
      {menu}
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${locationName}?`}
        description="This permanently removes the location."
        confirmLabel="Delete"
        tone="danger"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() =>
          startTransition(async () => {
            const r = await deleteLocationAction(locationId);
            if (r && !r.ok) {
              setError(r.error);
              setConfirmDelete(false);
            } else router.refresh();
          })
        }
      />
    </div>
  );
}
