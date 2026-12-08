import { cn } from "@/lib/utils";

type CarRideStripProps = {
  className?: string;
  tone?: "hero" | "light" | "navy";
};

function CarSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      className={cn("h-10 w-24 sm:h-12 sm:w-28", className)}
      aria-hidden
    >
      <path
        d="M14 30h8l8-12h36l10 12h16c3 0 5 2 5 5v5H9v-5c0-3 2-5 5-5z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="M34 18h28l7 10H28l6-10z"
        fill="#93C5FD"
        opacity="0.9"
      />
      <circle cx="32" cy="38" r="6" fill="#020617" />
      <circle cx="32" cy="38" r="2.5" fill="#94A3B8" />
      <circle cx="88" cy="38" r="6" fill="#020617" />
      <circle cx="88" cy="38" r="2.5" fill="#94A3B8" />
      <rect x="98" y="28" width="5" height="3" rx="1" fill="#FDE68A" />
    </svg>
  );
}

export function CarRideStrip({ className, tone = "hero" }: CarRideStripProps) {
  const roadBg =
    tone === "light"
      ? "bg-brand-navy/90"
      : tone === "navy"
        ? "bg-black/35"
        : "bg-black/40";

  return (
    <div
      className={cn(
        "pointer-events-none relative h-14 w-full overflow-hidden sm:h-20",
        className,
      )}
      aria-hidden
    >
      <div className={cn("absolute inset-x-0 bottom-0 h-9 sm:h-12", roadBg)}>
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 road-strip opacity-80" />
      </div>

      <div className="absolute bottom-2.5 left-0 text-brand-primary car-ride sm:bottom-4">
        <CarSvg className="h-8 w-20 sm:h-12 sm:w-28" />
      </div>
      <div className="absolute bottom-4 left-0 hidden text-[#60A5FA] car-ride-slow opacity-80 sm:bottom-6 sm:block">
        <CarSvg className="h-8 w-20 sm:h-9 sm:w-24" />
      </div>
      <div className="absolute bottom-1.5 left-0 text-white/90 car-ride-reverse opacity-70 sm:bottom-2">
        <CarSvg className="h-6 w-16 sm:h-8 sm:w-20" />
      </div>
    </div>
  );
}
