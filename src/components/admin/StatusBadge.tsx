import {
  BADGE_DOT_CLASSES,
  BADGE_TONE_CLASSES,
  getStatusLabel,
  getStatusTone,
} from "@/lib/admin-status";
import { cn } from "@/lib/utils";
import type { BadgeTone } from "@/types/admin";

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
  const resolvedTone = tone ?? (status ? getStatusTone(status) : "neutral");
  const resolvedLabel = label ?? (status ? getStatusLabel(status) : "");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        BADGE_TONE_CLASSES[resolvedTone],
        className,
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", BADGE_DOT_CLASSES[resolvedTone])}
          aria-hidden
        />
      )}
      {resolvedLabel}
    </span>
  );
}
