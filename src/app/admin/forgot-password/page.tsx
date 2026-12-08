import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function AdminForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0B5ED7]/10 text-[#0B5ED7]">
          <KeyRound className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A]">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Self-service password reset by email is not enabled yet. Please
          contact a system administrator to have your password reset.
        </p>
        <Link
          href="/admin/login"
          className="mt-6 inline-flex items-center gap-2 rounded text-sm font-semibold text-[#0B5ED7] hover:underline focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
