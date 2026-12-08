"use client";

import Link from "next/link";
import { ChevronDown, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SessionAdmin } from "@/types/admin";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { StatusBadge } from "./StatusBadge";

export function AdminProfileMenu({ admin }: { admin: SessionAdmin }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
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

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label="Open profile menu"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none sm:pr-3"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B5ED7] text-xs font-bold text-white">
          {getInitials(admin.name)}
        </span>
        <span className="hidden max-w-[140px] truncate text-sm font-semibold text-[#0F172A] sm:block">
          {admin.name}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-[#64748B] transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          <div className="min-w-0 border-b border-slate-100 px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold text-[#0F172A]">
              {admin.name}
            </p>
            <p className="truncate text-xs text-[#64748B]">{admin.email}</p>
            <div className="mt-2">
              <StatusBadge status={admin.role} dot={false} />
            </div>
          </div>
          <div className="pt-1.5">
            <Link
              href="/admin/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/60 focus-visible:outline-none"
            >
              <UserRound className="h-4 w-4 text-[#64748B]" aria-hidden />
              Profile
            </Link>
            <AdminLogoutButton variant="menu" />
          </div>
        </div>
      )}
    </div>
  );
}
