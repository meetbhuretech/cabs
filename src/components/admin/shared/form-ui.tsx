"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AdminButton } from "@/components/admin/AdminButton";
import { cn } from "@/lib/utils";

export function AdminSubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <AdminButton type="submit" loading={pending}>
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
