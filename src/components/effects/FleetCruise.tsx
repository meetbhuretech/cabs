import { cn } from "@/lib/utils";

/** Compact hatch silhouette — different from banner sedan. */
function HatchSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 44" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M12 28h6l7-10h28l14 10h12c2.5 0 4 2 4 4.5V38H8v-5.5C8 30 10 28 12 28z"
        fill="currentColor"
      />
      <path d="M28 18h22l10 10H20l8-10z" fill="#BFDBFE" opacity="0.85" />
      <g className="wheel-spin origin-center" style={{ transformOrigin: "26px 36px" }}>
        <circle cx="26" cy="36" r="5" fill="#020617" />
        <circle cx="26" cy="36" r="2" fill="#94A3B8" />
      </g>
      <g className="wheel-spin origin-center" style={{ transformOrigin: "72px 36px" }}>
        <circle cx="72" cy="36" r="5" fill="#020617" />
        <circle cx="72" cy="36" r="2" fill="#94A3B8" />
      </g>
      <rect x="84" y="26" width="4" height="2.5" rx="1" fill="#FDE68A" />
    </svg>
  );
}

/** Tall SUV silhouette. */
function SuvSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 52" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M10 30h8l8-14h48l14 14h12c3 0 5 2.5 5 5.5V42H5v-6.5C5 32.5 7.5 30 10 30z"
        fill="currentColor"
      />
      <path d="M30 16h36l12 14H20l10-14z" fill="#93C5FD" opacity="0.8" />
      <circle cx="30" cy="42" r="6" fill="#020617" />
      <circle cx="30" cy="42" r="2.5" fill="#64748B" />
      <circle cx="90" cy="42" r="6" fill="#020617" />
      <circle cx="90" cy="42" r="2.5" fill="#64748B" />
      <rect x="102" y="28" width="5" height="3" rx="1" fill="#FDE68A" />
    </svg>
  );
}

/** Van / MPV silhouette. */
function VanSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 50" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M8 22h78l18 12h12c3 0 5 2 5 5v7H6v-8c0-3 2-5 5-5h-3z"
        fill="currentColor"
      />
      <path d="M18 22h28v12H14l4-12z" fill="#BFDBFE" opacity="0.75" />
      <path d="M50 22h30v12H50V22z" fill="#93C5FD" opacity="0.55" />
      <circle cx="32" cy="42" r="5.5" fill="#020617" />
      <circle cx="32" cy="42" r="2" fill="#94A3B8" />
      <circle cx="98" cy="42" r="5.5" fill="#020617" />
      <circle cx="98" cy="42" r="2" fill="#94A3B8" />
    </svg>
  );
}

type FleetCruiseProps = {
  className?: string;
  tone?: "light" | "sky";
};

/**
 * Light-section fleet parade — hatch, SUV, van with bounce + stagger.
 * Intentionally different from the dark banner road strip.
 */
export function FleetCruise({ className, tone = "light" }: FleetCruiseProps) {
  const track =
    tone === "sky"
      ? "from-sky-100/80 via-brand-light to-blue-100/70"
      : "from-white/40 via-brand-blue-soft/60 to-white/40";

  return (
    <div
      className={cn(
        "pointer-events-none relative h-16 w-full overflow-hidden sm:h-20",
        className,
      )}
      aria-hidden
    >
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-10 bg-gradient-to-r sm:h-12",
          track,
        )}
      >
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-brand-primary/20" />
        <div className="lane-dash absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2" />
      </div>

      <div className="fleet-cruise absolute bottom-3 left-0 text-brand-navy sm:bottom-4">
        <div className="car-bounce h-8 w-[4.5rem] sm:h-10 sm:w-24">
          <HatchSvg />
        </div>
      </div>
      <div className="fleet-cruise-mid absolute bottom-2 left-0 text-brand-primary sm:bottom-3">
        <div className="car-bounce-delayed h-9 w-24 sm:h-11 sm:w-28">
          <SuvSvg />
        </div>
      </div>
      <div className="fleet-cruise-slow absolute bottom-3.5 left-0 text-sky-600 sm:bottom-5">
        <div className="car-bounce h-8 w-28 sm:h-9 sm:w-32">
          <VanSvg />
        </div>
      </div>
    </div>
  );
}
