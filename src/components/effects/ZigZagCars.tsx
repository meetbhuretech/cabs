import { cn } from "@/lib/utils";

function ZipCar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 32" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M6 18h7l7-9h30l9 9h12c2 0 3.5 1.5 3.5 3.5V26H4v-4.5C4 19.5 5 18 6 18z"
        fill="currentColor"
      />
      <path d="M22 9h22l7 9H17l5-9z" fill="#BAE6FD" opacity="0.85" />
      <circle cx="24" cy="24" r="4" fill="#020617" />
      <circle cx="62" cy="24" r="4" fill="#020617" />
      <rect x="74" y="16" width="4" height="2" rx="0.5" fill="#FDE68A" />
      {/* motion lines */}
      <path d="M2 14h6M1 18h5M2 22h6" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
    </svg>
  );
}

type ZigZagCarsProps = {
  className?: string;
};

/**
 * Cars weave up and down while crossing — zigzag motion, unlike banner flat drive.
 */
export function ZigZagCars({ className }: ZigZagCarsProps) {
  return (
    <div
      className={cn(
        "pointer-events-none relative h-14 w-full overflow-hidden sm:h-16",
        className,
      )}
      aria-hidden
    >
      <div className="zigzag-car absolute left-0 top-1/2 text-brand-primary">
        <div className="h-7 w-16 sm:h-8 sm:w-20">
          <ZipCar />
        </div>
      </div>
      <div className="zigzag-car-alt absolute left-0 top-1/2 text-sky-600 opacity-70">
        <div className="h-6 w-14 scale-x-[-1] sm:h-7 sm:w-16">
          <ZipCar />
        </div>
      </div>
    </div>
  );
}
