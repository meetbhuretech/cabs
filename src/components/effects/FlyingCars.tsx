import { cn } from "@/lib/utils";

function FlyerCar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 56" className={cn("h-full w-full", className)} aria-hidden>
      <path
        d="M18 34h10l10-14h42l12 14h20c4 0 6 2.5 6 6v6H12v-6c0-3.5 2.5-6 6-6z"
        fill="currentColor"
      />
      <path d="M40 20h34l8 12H34l6-12z" fill="#BFDBFE" opacity="0.7" />
      <circle cx="40" cy="44" r="6" fill="#020617" />
      <circle cx="40" cy="44" r="2.5" fill="#94A3B8" />
      <circle cx="102" cy="44" r="6" fill="#020617" />
      <circle cx="102" cy="44" r="2.5" fill="#94A3B8" />
      <rect x="116" y="32" width="6" height="3" rx="1" fill="#FDE68A" opacity="0.8" />
    </svg>
  );
}

/** Soft, hero-only decoration — kept quiet so it never fights the content. */
export function FlyingCars() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] hidden overflow-hidden sm:block"
      aria-hidden
    >
      <div className="fly-car-soft absolute top-[22%] left-0 opacity-[0.18]">
        <div className="h-8 w-20 text-sky-300 sm:h-9 sm:w-[5.25rem]">
          <FlyerCar />
        </div>
      </div>
      <div className="fly-car-soft-slow absolute top-[68%] left-0 opacity-[0.14]">
        <div className="h-7 w-[4.5rem] text-blue-200 sm:h-8 sm:w-20">
          <FlyerCar />
        </div>
      </div>
    </div>
  );
}
