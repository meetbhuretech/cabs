import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Permission } from "@/lib/permissions";

export const ADMIN_ROLES = ["ADMIN", "MANAGER", "STAFF"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/**
 * The only admin shape that is allowed to leave the server.
 * It intentionally has no passwordHash or other sensitive fields.
 */
export type SessionAdmin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Item is hidden from the sidebar unless the admin role has this permission. */
  permission: Permission;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  items: AdminNavItem[];
};

export type AdminNavEntry =
  | { type: "item"; item: AdminNavItem }
  | { type: "group"; group: AdminNavGroup };

export type StatTone = "primary" | "success" | "warning" | "danger" | "neutral";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

export type AdminTableColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Applied to the <th>/<td> on desktop (e.g. text alignment or width). */
  className?: string;
  /** Right-align numeric columns. */
  align?: "left" | "right";
  /** Used as the card title on small screens. Defaults to the first column. */
  primary?: boolean;
};

export type RecentBooking = {
  id: string;
  bookingNumber: string;
  customerName: string;
  pickupLocation: string;
  destination: string;
  vehicleName: string;
  pickupDate: Date;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
};

export type DashboardStats = {
  totalBookings: number;
  todayBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalCustomers: number;
  newEnquiries: number;
  totalRevenue: number;
  pendingPaymentsAmount: number;
  pendingPaymentsCount: number;
};
