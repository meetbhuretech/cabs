import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { deleteBookingAction } from "@/app/admin/(panel)/bookings/actions";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BookingStatusSelect } from "@/components/admin/bookings/BookingStatusSelect";
import { AdminDeleteButton } from "@/components/admin/shared/AdminDeleteButton";
import { formatCalendarDate, formatCurrencyInr, formatDateTimeIst } from "@/lib/format";
import type { AdminBookingListItem } from "@/lib/bookings-admin";
import type { AdminTableColumn } from "@/types/admin";

export function BookingsTable({
  bookings,
  canManage,
}: {
  bookings: AdminBookingListItem[];
  canManage: boolean;
}) {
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
    {
      key: "customer",
      header: "Customer",
      cell: (r) => <span className="font-medium">{r.customerName}</span>,
    },
    {
      key: "route",
      header: "Route",
      cell: (r) => (
        <span className="text-[#475569]">
          {r.pickupLocation} → {r.destination}
        </span>
      ),
    },
    {
      key: "date",
      header: "Pickup",
      cell: (r) => (
        <span className="whitespace-nowrap text-[#475569]">
          {formatCalendarDate(r.pickupDate)}
        </span>
      ),
    },
    {
      key: "created",
      header: "Booked on",
      cell: (r) => (
        <span className="whitespace-nowrap text-[#475569]">
          {formatDateTimeIst(r.createdAt)}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (r) => (
        <span className="font-semibold tabular-nums">
          {formatCurrencyInr(r.totalAmount)}
        </span>
      ),
    },
    {
      key: "pay",
      header: "Payment",
      cell: (r) =>
        canManage ? (
          <BookingStatusSelect
            id={r.id}
            bookingStatus={r.bookingStatus}
            paymentStatus={r.paymentStatus}
            field="paymentStatus"
          />
        ) : (
          <StatusBadge status={r.paymentStatus} />
        ),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) =>
        canManage ? (
          <BookingStatusSelect
            id={r.id}
            bookingStatus={r.bookingStatus}
            paymentStatus={r.paymentStatus}
            field="bookingStatus"
          />
        ) : (
          <StatusBadge status={r.bookingStatus} />
        ),
    },
    {
      key: "actions",
      header: "",
      cell: (r) =>
        canManage ? (
          <AdminDeleteButton
            title={`Delete ${r.bookingNumber}?`}
            description="The booking and its payment record will be removed. This cannot be undone."
            buttonLabel="Delete"
            size="sm"
            variant="ghost"
            onDelete={deleteBookingAction.bind(null, r.id)}
          />
        ) : null,
    },
  ];
  return (
    <AdminTable
      caption="Bookings"
      tableFrom="lg"
      columns={columns}
      rows={bookings}
      getRowKey={(r) => r.id}
      empty={<EmptyState icon={CalendarCheck} title="No bookings" description="No bookings match. Website and desk bookings appear here." />}
    />
  );
}
