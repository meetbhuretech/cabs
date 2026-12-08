import { cn } from "@/lib/utils";

function CurveCar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 28" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M6 16h5l5-8h22l7 8h8c2 0 3 1.5 3 3.5V24H4v-4.5C4 17.5 5 16 6 16z"
        fill="currentColor"
      />
      <path d="M18 8h16l5 8H14l4-8z" fill="#E0F2FE" opacity="0.9" />
      <circle cx="18" cy="22" r="3.5" fill="#020617" />
      <circle cx="44" cy="22" r="3.5" fill="#020617" />
      <rect x="50" y="14" width="3" height="2" rx="0.5" fill="#FDE68A" />
    </svg>
  );
}

type CurveDriveProps = {
  className?: string;
  tone?: "light" | "dark";
};

/**
 * Cars travel along a curved route path — not a flat horizontal road like the banner.
 */
export function CurveDrive({ className, tone = "light" }: CurveDriveProps) {
  const stroke = tone === "dark" ? "rgba(147,197,253,0.45)" : "rgba(11,94,215,0.35)";
  const carA = tone === "dark" ? "text-sky-300" : "text-brand-primary";
  const carB = tone === "dark" ? "text-blue-200" : "text-sky-500";

  return (
    <div
      className={cn(
        "pointer-events-none relative h-28 w-full overflow-hidden sm:h-36",
        className,
      )}
      aria-hidden
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1200 160"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          className="route-dash"
          d="M-20 110 C 180 40, 320 150, 520 80 S 820 30, 1020 100 S 1180 140, 1220 90"
          stroke={stroke}
          strokeWidth="2.5"
        />
        <path
          className="route-dash"
          d="M-40 130 C 200 90, 360 160, 560 110 S 860 50, 1220 120"
          stroke={stroke}
          strokeWidth="1.5"
          opacity="0.55"
          style={{ animationDuration: "1.5s" }}
        />
      </svg>

      <div className={cn("curve-car-a absolute top-0 left-0", carA)}>
        <div className="h-6 w-14 sm:h-7 sm:w-16">
          <CurveCar />
        </div>
      </div>
      <div className={cn("curve-car-b absolute top-0 left-0", carB)}>
        <div className="h-5 w-12 opacity-80 sm:h-6 sm:w-14">
          <CurveCar />
        </div>
      </div>
    </div>
  );
}
