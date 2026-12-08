import { MapPin } from "lucide-react";
import { popularRoutes } from "@/data/routes";

const trustPills = [
  "Verified drivers",
  "24/7 desk support",
  "Transparent fares",
  "Airport & outstation",
  "Clean maintained fleet",
];

export function DestinationMarquee() {
  const destinations = popularRoutes.map(
    (route) => `${route.from} → ${route.to}`,
  );
  const row = [...destinations, ...trustPills];
  const loop = [...row, ...row];

  return (
    <section
      className="surface-blue-band relative overflow-hidden border-b border-brand-navy/20"
      aria-label="Popular destinations and trust signals"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.28),transparent_65%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0b1f3a] to-transparent sm:w-24"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#2563eb] to-transparent sm:w-24"
        aria-hidden
      />

      <div className="marquee-track relative flex w-max items-center gap-3 py-3.5 sm:py-4">
        {loop.map((label, index) => {
          const isRoute = label.includes("→");
          return (
            <span
              key={`${label}-${index}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[13px] font-medium text-white shadow-sm shadow-brand-navy/20 backdrop-blur-sm sm:text-sm"
            >
              {isRoute ? (
                <MapPin className="h-3.5 w-3.5 text-sky-300" aria-hidden />
              ) : (
                <span
                  className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                  aria-hidden
                />
              )}
              {label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
