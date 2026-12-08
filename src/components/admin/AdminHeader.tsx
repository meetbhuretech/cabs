"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Menu } from "lucide-react";
import { getAdminPageTitle } from "@/config/admin-nav";
import type { SessionAdmin } from "@/types/admin";
import { AdminProfileMenu } from "./AdminProfileMenu";

type AdminHeaderProps = {
  admin: SessionAdmin;
  onMenuClick: () => void;
  menuOpen: boolean;
};

export function AdminHeader({ admin, onMenuClick, menuOpen }: AdminHeaderProps) {
  const pathname = usePathname();
  const title = getAdminPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="admin-drawer"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#0F172A] hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {/* Page title on small screens; the page itself renders the h1. */}
      <p className="min-w-0 flex-1 truncate text-base font-semibold text-[#0F172A] lg:hidden">
        {title}
      </p>

      <div className="hidden min-w-0 flex-1 lg:block">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-[#64748B] hover:text-[#0B5ED7] focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none"
        >
          View website
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <AdminProfileMenu admin={admin} />
    </header>
  );
}
