import { cn } from "@/lib/utils";
import type { BadgeTone } from "@/types/admin";

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]/10 text-[#15803D] ring-[#16A34A]/20",
  warning: "bg-[#F59E0B]/15 text-[#B45309] ring-[#F59E0B]/30",
  danger: "bg-[#DC2626]/10 text-[#B91C1C] ring-[#DC2626]/20",
  info: "bg-[#0B5ED7]/10 text-[#0A4DB0] ring-[#0B5ED7]/20",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200",
};

const dotClasses: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]",
  warning: "bg-[#F59E0B]",
  danger: "bg-[#DC2626]",
  info: "bg-[#0B5ED7]",
  neutral: "bg-slate-400",
};

/** Known statuses across Booking, Payment, Inquiry and AdminUser. */
const STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  // BookingStatus
  PENDING_PAYMENT: { label: "Pending Payment", tone: "warning" },
  CONFIRMED: { label: "Confirmed", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  COMPLETED: { label: "Completed", tone: "info" },
  // PaymentStatus
  CREATED: { label: "Not Paid", tone: "neutral" },
  PENDING: { label: "Pending", tone: "warning" },
  PAID: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "info" },
  // InquiryStatus
  NEW: { label: "New", tone: "info" },
  IN_PROGRESS: { label: "In Progress", tone: "warning" },
  CLOSED: { label: "Closed", tone: "neutral" },
  // AdminRole
  ADMIN: { label: "Admin", tone: "info" },
  MANAGER: { label: "Manager", tone: "warning" },
  STAFF: { label: "Staff", tone: "neutral" },
  // DriverStatus
  AVAILABLE: { label: "Available", tone: "success" },
  ON_TRIP: { label: "On trip", tone: "warning" },
  OFF_DUTY: { label: "Off duty", tone: "neutral" },
  // Generic
  ACTIVE: { label: "Active", tone: "success" },
  INACTIVE: { label: "Inactive", tone: "neutral" },
};

function humanize(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

type StatusBadgeProps = {
  /** Enum-style status, e.g. `CONFIRMED`. Unknown values render neutral. */
  status?: string;
  /** Overrides the label derived from `status`. */
  label?: string;
  /** Overrides the tone derived from `status`. */
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
};

export function StatusBadge({
  status,
  label,
  tone,
  dot = true,
  className,
}: StatusBadgeProps) {
  const known = status ? STATUS_MAP[status] : undefined;
  const resolvedTone = tone ?? known?.tone ?? "neutral";
  const resolvedLabel = label ?? known?.label ?? (status ? humanize(status) : "");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        toneClasses[resolvedTone],
        className,
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotClasses[resolvedTone])}
          aria-hidden
        />
      )}
      {resolvedLabel}
    </span>
  );
}
