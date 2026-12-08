import Link from "next/link";
import { Route as RouteIcon } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { AdminRouteListItem } from "@/lib/routes-shared";
import type { AdminTableColumn } from "@/types/admin";
import { RouteRowActions } from "./RouteRowActions";

export function RoutesTable({ routes, canManage }: { routes: AdminRouteListItem[]; canManage: boolean }) {
  const columns: AdminTableColumn<AdminRouteListItem>[] = [
    {
      key: "route",
      header: "Route",
      primary: true,
      cell: (row) => (
        <div>
          <p className="font-semibold">{row.fromCity} → {row.toCity}</p>
        </div>
      ),
    },
    { key: "km", header: "Distance", align: "right", cell: (row) => `${row.distanceKm} km` },
    { key: "duration", header: "Duration", cell: (row) => row.durationText },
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
    {
      key: "actions",
      header: "",
      cell: (row) => (
        <RouteRowActions routeId={row.id} label={`${row.fromCity} → ${row.toCity}`} isActive={row.isActive} canManage={canManage} />
      ),
    },
  ];

  return (
    <AdminTable
      caption="Routes"
      columns={columns}
      rows={routes}
      getRowKey={(r) => r.id}
      empty={
        <EmptyState
          icon={RouteIcon}
          title="No routes yet"
          description="Add intercity routes for fare estimates and the homepage."
          action={canManage ? <Link href="/admin/routes/new" className="text-sm font-semibold text-[#0B5ED7] hover:underline">Add route</Link> : undefined}
        />
      }
    />
  );
}
