import { cn } from "@/lib/utils";

function MiniCab({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 36" className={cn("h-full w-full drop-shadow-md", className)} aria-hidden>
      <path
        d="M8 22h6l6-9h28l8 9h10c2 0 3.5 1.5 3.5 3.5V30H6v-4.5C6 23.5 7 22 8 22z"
        fill="currentColor"
      />
      <path d="M22 13h20l6 9H18l4-9z" fill="#DBEAFE" opacity="0.9" />
      <circle cx="22" cy="28" r="4" fill="#020617" />
      <circle cx="54" cy="28" r="4" fill="#020617" />
      <rect x="62" y="20" width="3.5" height="2" rx="0.5" fill="#FDE68A" />
    </svg>
  );
}

type PopFleetProps = {
  className?: string;
};

/**
 * Corner pop-in / float cars — bobbing in place, not driving across like the banner.
 */
export function PopFleet({ className }: PopFleetProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-[1] overflow-hidden",
        className,
      )}
      aria-hidden
    >
      <div className="pop-car-float absolute top-[12%] right-[6%] hidden text-brand-primary opacity-40 sm:block">
        <div className="h-8 w-16 rotate-[-8deg] sm:h-9 sm:w-[4.5rem]">
          <MiniCab />
        </div>
      </div>
      <div className="pop-car-float-delayed absolute bottom-[18%] left-[5%] hidden text-sky-500 opacity-35 md:block">
        <div className="h-7 w-14 rotate-[6deg] scale-x-[-1]">
          <MiniCab />
        </div>
      </div>
      <div className="pop-car-float-slow absolute top-[40%] right-[18%] hidden text-brand-navy opacity-25 lg:block">
        <div className="h-6 w-12 rotate-[-3deg]">
          <MiniCab />
        </div>
      </div>
    </div>
  );
}
