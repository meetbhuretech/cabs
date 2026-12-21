import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { formatCalendarDate, formatCurrencyInr } from "@/lib/format";
import type { AdminTableColumn, RecentBooking } from "@/types/admin";
import { AdminTable } from "./AdminTable";
import { EmptyState } from "./EmptyState";
import { StatusBadge } from "./StatusBadge";

const columns: AdminTableColumn<RecentBooking>[] = [
  {
    key: "bookingNumber",
    header: "Booking Number",
    primary: true,
    cell: (row) => (
      <Link
        href={`/admin/bookings/${row.id}`}
        className="font-semibold whitespace-nowrap text-[#0B5ED7] hover:underline"
      >
        {row.bookingNumber}
      </Link>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (row) => row.customerName,
  },
  {
    key: "route",
    header: "Route",
    cell: (row) => (
      <span
        className="block break-words xl:max-w-[170px] xl:truncate"
        title={`${row.pickupLocation} → ${row.destination}`}
      >
        {row.pickupLocation} → {row.destination}
      </span>
    ),
  },
  { key: "vehicle", header: "Vehicle", cell: (row) => row.vehicleName },
  {
    key: "date",
    header: "Date",
    cell: (row) => (
      <span className="whitespace-nowrap">
        {formatCalendarDate(row.pickupDate)}
      </span>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (row) => formatCurrencyInr(row.totalAmount),
  },
  {
    key: "payment",
    header: "Payment",
    cell: (row) => <StatusBadge status={row.paymentStatus} />,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusBadge status={row.bookingStatus} />,
  },
];

export function RecentBookingsTable({ bookings }: { bookings: RecentBooking[] }) {
  return (
    <AdminTable
      caption="Recent bookings"
      tableFrom="xl"
      columns={columns}
      rows={bookings}
      getRowKey={(booking) => booking.id}
      empty={
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          description="New bookings from the website will appear here."
          action={
            <Link
              href="/admin/bookings"
              className="text-sm font-semibold text-[#0B5ED7] hover:underline"
            >
              Go to bookings
            </Link>
          }
        />
      }
    />
  );
}
