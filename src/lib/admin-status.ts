import type { BadgeTone } from "@/types/admin";

export const STATUS_META: Record<string, { label: string; tone: BadgeTone }> = {
  PENDING_PAYMENT: { label: "Pending Payment", tone: "warning" },
  CONFIRMED: { label: "Confirmed", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  COMPLETED: { label: "Completed", tone: "info" },
  CREATED: { label: "Not Paid", tone: "neutral" },
  PENDING: { label: "Pending", tone: "warning" },
  PAID: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "info" },
  NEW: { label: "New", tone: "info" },
  IN_PROGRESS: { label: "In Progress", tone: "warning" },
  CLOSED: { label: "Closed", tone: "neutral" },
  ADMIN: { label: "Admin", tone: "info" },
  MANAGER: { label: "Manager", tone: "warning" },
  STAFF: { label: "Staff", tone: "neutral" },
  AVAILABLE: { label: "Available", tone: "success" },
  ON_TRIP: { label: "On trip", tone: "warning" },
  OFF_DUTY: { label: "Off duty", tone: "neutral" },
  ACTIVE: { label: "Active", tone: "success" },
  INACTIVE: { label: "Inactive", tone: "neutral" },
};

export const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]/10 text-[#15803D] ring-[#16A34A]/20",
  warning: "bg-[#F59E0B]/15 text-[#B45309] ring-[#F59E0B]/30",
  danger: "bg-[#DC2626]/10 text-[#B91C1C] ring-[#DC2626]/20",
  info: "bg-[#0B5ED7]/10 text-[#0A4DB0] ring-[#0B5ED7]/20",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200",
};

export const BADGE_DOT_CLASSES: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]",
  warning: "bg-[#F59E0B]",
  danger: "bg-[#DC2626]",
  info: "bg-[#0B5ED7]",
  neutral: "bg-slate-400",
};

/** Closed <select> fill — Paid/Confirmed are green, Failed/Cancelled red, etc. */
export const STATUS_SELECT_TONE_CLASSES: Record<BadgeTone, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80",
  warning:
    "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100/80",
  danger: "border-red-200 bg-red-50 text-red-800 hover:bg-red-100/80",
  info: "border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100/80",
  neutral: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/70",
};

export const STATUS_OPTION_TONE_CLASSES: Record<BadgeTone, string> = {
  success: "bg-emerald-50 text-emerald-800",
  warning: "bg-amber-50 text-amber-900",
  danger: "bg-red-50 text-red-800",
  info: "bg-sky-50 text-sky-800",
  neutral: "bg-white text-slate-700",
};

function humanize(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getStatusTone(status: string): BadgeTone {
  return STATUS_META[status]?.tone ?? "neutral";
}

export function getStatusLabel(status: string): string {
  return STATUS_META[status]?.label ?? humanize(status);
}
