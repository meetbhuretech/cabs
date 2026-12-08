"use client";

import { Loader2, LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";
import { logoutAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

function LogoutSubmit({
  variant,
  label,
}: {
  variant: "menu" | "sidebar";
  label: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      role={variant === "menu" ? "menuitem" : undefined}
      className={cn(
        "flex w-full items-center gap-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/60 focus-visible:outline-none disabled:opacity-60",
        variant === "menu" &&
          "rounded-md px-3 py-2 text-[#DC2626] hover:bg-red-50",
        variant === "sidebar" &&
          "justify-center rounded-lg border border-white/15 px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white",
      )}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <LogOut className="h-4 w-4" aria-hidden />
      )}
      {pending ? "Signing out…" : label}
    </button>
  );
}

export function AdminLogoutButton({
  variant = "menu",
  label = "Logout",
}: {
  variant?: "menu" | "sidebar";
  label?: string;
}) {
  return (
    <form action={logoutAction}>
      <LogoutSubmit variant={variant} label={label} />
    </form>
  );
}
