"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AdminButton } from "@/components/admin/AdminButton";
import { cn } from "@/lib/utils";

export function AdminSubmitButton({
  label,
  variant = "primary",
}: {
  label: string;
  variant?: "primary" | "outline";
}) {
  const { pending } = useFormStatus();
  return (
    <AdminButton type="submit" loading={pending} variant={variant}>
      {pending ? "Saving…" : label}
    </AdminButton>
  );
}

export function AdminFormField({
  label,
  name,
  error,
  children,
  hint,
}: {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-[#DC2626]" id={`${name}-error`}>
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p>
      )}
    </div>
  );
}

export function adminInputClass(error?: string) {
  return cn(
    "h-11 w-full rounded-lg border bg-white px-3.5 text-[15px] text-[#0F172A] transition-shadow placeholder:text-slate-400 focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]",
    error ? "border-[#DC2626]" : "border-slate-300",
  );
}

export function adminTextareaClass(error?: string) {
  return cn(
    "min-h-[7rem] w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] transition-shadow placeholder:text-slate-400 focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)]",
    error ? "border-[#DC2626]" : "border-slate-300",
  );
}

/** Stacks on phones, wraps instead of overflowing on tablet/desktop. */
export const adminFilterBarClass =
  "mb-4 flex min-w-0 flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:flex-wrap sm:items-center sm:p-4";

export const adminListCardClass =
  "min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]";

export const adminFilterInputClass =
  "h-10 min-w-0 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)] sm:min-w-[12rem] sm:flex-1";

export const adminFilterSelectClass =
  "h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#0B5ED7] focus:shadow-[0_0_0_3px_rgba(11,94,215,0.15)] sm:w-auto sm:min-w-[10.5rem]";
