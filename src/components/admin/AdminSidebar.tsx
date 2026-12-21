"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarFront, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import {
  ADMIN_NAV,
  isNavItemActive,
} from "@/config/admin-nav";
import { getInitials } from "@/lib/format";
import { can } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { AdminNavGroup, AdminNavItem, SessionAdmin } from "@/types/admin";
import { AdminLogoutButton } from "./AdminLogoutButton";
import { StatusBadge } from "./StatusBadge";

type AdminSidebarProps = {
  admin: SessionAdmin;
  /** Called after a link is followed (used to close the mobile drawer). */
  onNavigate?: () => void;
  /** Renders a close button (mobile drawer only). */
  onClose?: () => void;
};

function NavLink({
  item,
  active,
  nested,
  onNavigate,
}: {
  item: AdminNavItem;
  active: boolean;
  nested?: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
        nested && "py-1.5 pl-4",
        active
          ? "bg-[#0B5ED7] text-white shadow-sm"
          : "text-white/70 hover:bg-white/10 hover:text-white",
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavGroup({
  group,
  items,
  pathname,
  onNavigate,
}: {
  group: AdminNavGroup;
  items: AdminNavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const hasActiveChild = items.some((item) =>
    isNavItemActive(pathname, item.href),
  );
  // Fleet is open by default; other groups open automatically when one of their pages is active.
  const [open, setOpen] = useState(group.id === "fleet" || hasActiveChild);
  const Icon = group.icon;
  const panelId = `nav-group-${group.id}`;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
          hasActiveChild && !open
            ? "bg-white/10 text-white"
            : "text-white/70 hover:bg-white/10 hover:text-white",
        )}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">{group.label}</span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open && (
        <div
          id={panelId}
          className="mt-1 ml-5 space-y-0.5 border-l border-white/10 pl-2"
        >
          {items.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              nested
              active={isNavItemActive(pathname, item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSidebar({ admin, onNavigate, onClose }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[#0B1F3A] text-white">
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B5ED7]">
            <CarFront className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[15px] font-bold">
              JRajCab
            </span>
            <span className="block text-[11px] font-medium tracking-wider text-white/50 uppercase">
              Admin Panel
            </span>
          </span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      <nav
        aria-label="Admin navigation"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-4"
      >
        {ADMIN_NAV.map((entry) => {
          if (entry.type === "item") {
            if (!can(admin.role, entry.item.permission)) return null;
            return (
              <NavLink
                key={entry.item.href}
                item={entry.item}
                active={isNavItemActive(pathname, entry.item.href)}
                onNavigate={onNavigate}
              />
            );
          }

          const visibleItems = entry.group.items.filter((item) =>
            can(admin.role, item.permission),
          );
          if (visibleItems.length === 0) return null;

          return (
            <NavGroup
              key={entry.group.id}
              group={entry.group}
              items={visibleItems}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-white/10 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B5ED7] text-sm font-bold">
            {getInitials(admin.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{admin.name}</p>
            <p className="truncate text-xs text-white/60">{admin.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <StatusBadge
            status={admin.role}
            dot={false}
            className="bg-white/10 text-white ring-white/20"
          />
        </div>
        <AdminLogoutButton variant="sidebar" />
      </div>
    </div>
  );
}
