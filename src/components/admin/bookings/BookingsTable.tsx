import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatCalendarDate, formatCurrencyInr } from "@/lib/format";
import type { AdminBookingListItem } from "@/lib/bookings-admin";
import type { AdminTableColumn } from "@/types/admin";

export function BookingsTable({ bookings }: { bookings: AdminBookingListItem[] }) {
  const columns: AdminTableColumn<AdminBookingListItem>[] = [
    {
      key: "number",
      header: "Booking",
      primary: true,
      cell: (r) => (
        <Link href={`/admin/bookings/${r.id}`} className="font-semibold text-[#0B5ED7] hover:underline">
          {r.bookingNumber}
        </Link>
      ),
    },
    { key: "customer", header: "Customer", cell: (r) => r.customerName },
    { key: "route", header: "Route", cell: (r) => `${r.pickupLocation} → ${r.destination}` },
    { key: "date", header: "Pickup", cell: (r) => formatCalendarDate(r.pickupDate) },
    { key: "amount", header: "Amount", align: "right", cell: (r) => formatCurrencyInr(r.totalAmount) },
    { key: "pay", header: "Payment", cell: (r) => <StatusBadge status={r.paymentStatus} /> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.bookingStatus} /> },
  ];
  return (
    <AdminTable
      caption="Bookings"
      tableFrom="lg"
      columns={columns}
      rows={bookings}
      getRowKey={(r) => r.id}
      empty={<EmptyState icon={CalendarCheck} title="No bookings" description="Website bookings appear here." />}
    />
  );
}
