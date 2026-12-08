import Image from "next/image";
import { CarFront } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatCurrencyInr } from "@/lib/format";
import {
  formatFuelType,
  formatVehicleCategory,
  type AdminVehicleListItem,
} from "@/lib/vehicles-shared";
import type { AdminTableColumn } from "@/types/admin";
import { VehicleRowActions } from "./VehicleRowActions";

type VehiclesTableProps = {
  vehicles: AdminVehicleListItem[];
  canManage: boolean;
};

export function VehiclesTable({ vehicles, canManage }: VehiclesTableProps) {
  const columns: AdminTableColumn<AdminVehicleListItem>[] = [
    {
      key: "name",
      header: "Vehicle",
      primary: true,
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
            {row.imageUrl ? (
              <Image
                src={row.imageUrl}
                alt=""
                fill
                className="object-cover"
                sizes="56px"
              />
            ) : (
              <span className="flex h-full items-center justify-center text-[#94A3B8]">
                <CarFront className="h-4 w-4" aria-hidden />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[#0F172A]">{row.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      cell: (row) => formatVehicleCategory(row.category),
    },
    {
      key: "seats",
      header: "Seats",
      align: "right",
      cell: (row) => row.seats,
    },
    {
      key: "fuel",
      header: "Fuel",
      cell: (row) => formatFuelType(row.fuel),
    },
    {
      key: "price",
      header: "₹ / km",
      align: "right",
      cell: (row) => formatCurrencyInr(row.pricePerKm),
    },
    {
      key: "minFare",
      header: "Min fare",
      align: "right",
      cell: (row) => formatCurrencyInr(row.minFare),
    },
    {
      key: "flags",
      header: "Flags",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.popular && (
            <StatusBadge label="Popular" tone="info" dot={false} />
          )}
          {row.recommended && (
            <StatusBadge label="Recommended" tone="success" dot={false} />
          )}
          {!row.popular && !row.recommended && (
            <span className="text-xs text-[#64748B]">—</span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <VehicleRowActions
          vehicleId={row.id}
          vehicleName={row.name}
          isActive={row.isActive}
          bookingCount={row.bookingCount}
          canManage={canManage}
        />
      ),
    },
  ];

  return (
    <AdminTable
      caption="Fleet vehicles"
      columns={columns}
      rows={vehicles}
      getRowKey={(vehicle) => vehicle.id}
      tableFrom="lg"
      empty={
        <EmptyState
          icon={CarFront}
          title="No vehicles found"
          description="Add your first vehicle, or clear filters to see the full fleet."
        />
      }
    />
  );
}
