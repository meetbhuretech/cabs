"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function AdminRootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin-root-error]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <TriangleAlert className="mx-auto h-10 w-10 text-[#DC2626]" aria-hidden />
        <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          This admin page failed to load. Try again, or return to sign in.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="h-11 rounded-lg bg-[#0B5ED7] px-4 text-sm font-semibold text-white hover:bg-[#0A53BE]"
          >
            Try again
          </button>
          <Link
            href="/admin/login"
            className="flex h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
