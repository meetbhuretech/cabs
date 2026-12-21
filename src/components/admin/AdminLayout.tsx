"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { SessionAdmin } from "@/types/admin";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

/**
 * Admin shell: fixed sidebar from `lg` up, slide-in drawer below it.
 * Receives only the narrow `SessionAdmin` (never password hashes).
 */
export function AdminLayout({
  admin,
  children,
}: {
  admin: SessionAdmin;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    // The drawer only exists below `lg`; close it if the viewport grows past that.
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onChange);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 min-h-0 lg:flex lg:flex-col">
        <AdminSidebar admin={admin} />
      </aside>

      {drawerOpen && (
        <div
          id="admin-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setDrawerOpen(false)}
            className="admin-drawer-overlay absolute inset-0 bg-[#0B1F3A]/60"
          />
          <div className="admin-drawer-panel absolute inset-y-0 left-0 w-[min(18rem,85vw)] shadow-xl">
            <AdminSidebar
              admin={admin}
              onNavigate={() => setDrawerOpen(false)}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <AdminHeader
          admin={admin}
          menuOpen={drawerOpen}
          onMenuClick={() => setDrawerOpen(true)}
        />
        <main className="min-w-0 flex-1 overflow-x-clip p-3 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
