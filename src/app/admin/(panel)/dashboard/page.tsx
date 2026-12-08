import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CarFront,
  CircleCheck,
  IndianRupee,
  Inbox,
  MapPin,
  Plus,
  Route as RouteIcon,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { RecentBookingsTable } from "@/components/admin/RecentBookingsTable";
import { LoadingState, Skeleton } from "@/components/admin/LoadingState";
import { StatCard } from "@/components/admin/StatCard";
import { getDashboardStats, getRecentBookings } from "@/lib/admin-dashboard";
import { requireAdmin } from "@/lib/auth";
import { formatCurrencyInr, formatNumber } from "@/lib/format";
import { can, type Permission } from "@/lib/permissions";
import type { AdminRole, SessionAdmin } from "@/types/admin";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const admin = await requireAdmin();
  if (!can(admin.role, "dashboard:view")) return <AccessDenied />;

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description={`Welcome back, ${admin.name.split(" ")[0]}. Here is what is happening with your business.`}
      />
      <Stats role={admin.role} />
      <div className="mt-6 space-y-6">
        <QuickActions admin={admin} />
        <RecentBookings />
      </div>
    </>
  );
}

async function Stats({ role }: { role: AdminRole }) {
  const stats = await getDashboardStats();

  return (
    <section aria-label="Key statistics">
      {!stats && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-sm text-[#92400E]"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>
            Statistics are unavailable right now. Check the database connection
            and refresh.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={stats ? formatNumber(stats.totalBookings) : null}
          icon={CalendarCheck}
          tone="primary"
          href="/admin/bookings"
        />
        <StatCard
          label="Today's Bookings"
          value={stats ? formatNumber(stats.todayBookings) : null}
          icon={CalendarDays}
          tone="primary"
          hint="Created today (IST)"
        />
        <StatCard
          label="Pending Bookings"
          value={stats ? formatNumber(stats.pendingBookings) : null}
          icon={CalendarClock}
          tone="warning"
          hint="Awaiting payment"
        />
        <StatCard
          label="Confirmed Bookings"
          value={stats ? formatNumber(stats.confirmedBookings) : null}
          icon={CircleCheck}
          tone="success"
        />
        <StatCard
          label="Total Customers"
          value={stats ? formatNumber(stats.totalCustomers) : null}
          icon={Users}
          tone="neutral"
          hint="Unique booking emails"
          href="/admin/customers"
        />
        <StatCard
          label="New Enquiries"
          value={stats ? formatNumber(stats.newEnquiries) : null}
          icon={Inbox}
          tone="warning"
          href="/admin/enquiries"
        />
        <StatCard
          label="Total Revenue"
          value={stats ? formatCurrencyInr(stats.totalRevenue) : null}
          icon={IndianRupee}
          tone="success"
          hint="From paid bookings"
        />
        <StatCard
          label="Pending Payments"
          value={stats ? formatCurrencyInr(stats.pendingPaymentsAmount) : null}
          icon={Wallet}
          tone="danger"
          hint={
            stats
              ? `${formatNumber(stats.pendingPaymentsCount)} unpaid booking${stats.pendingPaymentsCount === 1 ? "" : "s"}`
              : undefined
          }
          href={can(role, "payments:view") ? "/admin/payments" : undefined}
        />
      </div>
    </section>
  );
}

async function RecentBookings() {
  const bookings = await getRecentBookings();

  return (
    <section
      aria-labelledby="recent-bookings-heading"
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
        <h2
          id="recent-bookings-heading"
          className="text-base font-semibold text-[#0F172A]"
        >
          Recent Bookings
        </h2>
        <Link
          href="/admin/bookings"
          className="rounded text-sm font-semibold text-[#0B5ED7] hover:underline focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none"
        >
          View all
        </Link>
      </div>
      {bookings ? (
        <RecentBookingsTable bookings={bookings} />
      ) : (
        <p className="px-5 py-10 text-center text-sm text-[#64748B]">
          Recent bookings could not be loaded.
        </p>
      )}
    </section>
  );
}

const QUICK_ACTIONS: {
  label: string;
  href: string;
  icon: typeof Plus;
  permission: Permission;
  primary?: boolean;
}[] = [
  {
    label: "Add Vehicle",
    href: "/admin/vehicles/new",
    icon: CarFront,
    permission: "vehicles:manage",
    primary: true,
  },
  {
    label: "Add Location",
    href: "/admin/locations/new",
    icon: MapPin,
    permission: "locations:manage",
  },
  {
    label: "Add Route",
    href: "/admin/routes/new",
    icon: RouteIcon,
    permission: "routes:manage",
  },
  {
    label: "View Bookings",
    href: "/admin/bookings",
    icon: CalendarCheck,
    permission: "bookings:view",
  },
  {
    label: "View Enquiries",
    href: "/admin/enquiries",
    icon: Inbox,
    permission: "enquiries:view",
  },
];

function QuickActions({ admin }: { admin: SessionAdmin }) {
  const actions = QUICK_ACTIONS.filter((action) =>
    can(admin.role, action.permission),
  );
  if (actions.length === 0) return null;

  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5"
    >
      <h2
        id="quick-actions-heading"
        className="mb-3 text-base font-semibold text-[#0F172A]"
      >
        Quick Actions
      </h2>
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:flex lg:flex-wrap">
        {actions.map((action) => (
          <AdminButton
            key={action.href}
            href={action.href}
            variant={action.primary ? "primary" : "outline"}
            leftIcon={<action.icon className="h-4 w-4" aria-hidden />}
            className="justify-start lg:w-auto"
            fullWidth
          >
            {action.label}
          </AdminButton>
        ))}
      </div>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="mb-2 h-8 w-48" />
      <Skeleton className="mb-6 h-4 w-72 max-w-full" />
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-[116px] rounded-xl" />
        ))}
      </div>
      <LoadingState label="Loading dashboard…" className="py-8" />
    </div>
  );
}
