import Link from "next/link";
import { IdCard } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { AdminDriverListItem } from "@/lib/drivers-shared";
import type { AdminTableColumn } from "@/types/admin";
import { DriverRowActions } from "./DriverRowActions";

export function DriversTable({ drivers, canManage }: { drivers: AdminDriverListItem[]; canManage: boolean }) {
  const columns: AdminTableColumn<AdminDriverListItem>[] = [
    { key: "name", header: "Driver", primary: true, cell: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "phone", header: "Phone", cell: (r) => r.phone },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "active", header: "Active", cell: (r) => <StatusBadge status={r.isActive ? "ACTIVE" : "INACTIVE"} /> },
    { key: "actions", header: "", cell: (r) => <DriverRowActions driverId={r.id} name={r.name} isActive={r.isActive} canManage={canManage} /> },
  ];
  return (
    <AdminTable caption="Drivers" columns={columns} rows={drivers} getRowKey={(r) => r.id} empty={<EmptyState icon={IdCard} title="No drivers" description="Add drivers for internal fleet tracking." action={canManage ? <Link href="/admin/drivers/new" className="text-sm font-semibold text-[#0B5ED7]">Add driver</Link> : undefined} />} />
  );
}
