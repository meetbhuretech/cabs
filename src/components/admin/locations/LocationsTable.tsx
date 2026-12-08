import Link from "next/link";
import { MapPin } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  locationTypeLabel,
  type AdminLocationListItem,
} from "@/lib/locations-shared";
import type { AdminTableColumn } from "@/types/admin";
import { LocationRowActions } from "./LocationRowActions";

export function LocationsTable({
  locations,
  canManage,
}: {
  locations: AdminLocationListItem[];
  canManage: boolean;
}) {
  const columns: AdminTableColumn<AdminLocationListItem>[] = [
    {
      key: "name",
      header: "Location",
      primary: true,
      cell: (row) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{row.name}</p>
          <p className="text-xs text-[#64748B]">
            {row.city}, {row.state}
          </p>
        </div>
      ),
    },
    { key: "type", header: "Tag", cell: (row) => locationTypeLabel(row.type) },
    {
      key: "flags",
      header: "Flags",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.isPopular && <StatusBadge label="Popular" tone="info" />}
          <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
        </div>
      ),
    },
    { key: "sort", header: "Order", align: "right", cell: (row) => row.sortOrder },
    {
      key: "actions",
      header: "",
      cell: (row) => (
        <LocationRowActions
          locationId={row.id}
          locationName={row.name}
          isActive={row.isActive}
          canManage={canManage}
        />
      ),
    },
  ];

  return (
    <AdminTable
      caption="Locations"
      columns={columns}
      rows={locations}
      getRowKey={(row) => row.id}
      empty={
        <EmptyState
          icon={MapPin}
          title="No locations yet"
          description="Add cities, areas and landmarks used in booking forms."
          action={
            canManage ? (
              <Link href="/admin/locations/new" className="text-sm font-semibold text-[#0B5ED7] hover:underline">
                Add location
              </Link>
            ) : undefined
          }
        />
      }
    />
  );
}
