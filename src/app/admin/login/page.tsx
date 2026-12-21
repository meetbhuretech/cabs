import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CarFront, ShieldCheck } from "lucide-react";
import { LoadingState } from "@/components/admin/LoadingState";
import { getAdminSession, getSafeAdminRedirect } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-screen flex-col bg-[#F8FAFC] lg:flex-row">
      <section className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-[#0B1F3A] p-12 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[#0B5ED7]/30 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B5ED7]">
            <CarFront className="h-6 w-6" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-bold">JRajCab</p>
            <p className="text-xs font-medium tracking-wider text-white/60 uppercase">
              Admin Panel
            </p>
          </div>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-bold">
            Run your cab business from one place.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">
            Manage bookings, fleet, routes and payments securely. Access is
            restricted to authorised staff.
          </p>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-white/50">
          <ShieldCheck className="h-4 w-4" aria-hidden />
          Protected area. Sign-ins are monitored.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
              <CarFront className="h-5 w-5" aria-hidden />
            </span>
            <p className="text-lg font-bold text-[#0B1F3A]">JRajCab Admin</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Sign in
            </h1>
            <p className="mt-1 mb-6 text-sm text-[#64748B]">
              Enter your credentials to access the admin panel.
            </p>
            <Suspense fallback={<LoadingState className="py-10" label="Loading…" />}>
              <LoginContent searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const destination = getSafeAdminRedirect(rawNext);

  // Authoritative check (database-backed): signed-in admins never see the form.
  if (await getAdminSession()) {
    redirect(destination);
  }

  return <LoginForm next={rawNext ? destination : undefined} />;
}
