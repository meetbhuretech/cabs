import { CabCard } from "./CabCard";
import type { CabVehicle } from "@/types";

type CabListProps = {
  cabs: CabVehicle[];
  onViewDetails: (cab: CabVehicle) => void;
  onSelect: (cab: CabVehicle) => void;
};

export function CabList({ cabs, onViewDetails, onSelect }: CabListProps) {
  if (cabs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-base font-semibold text-brand-navy">
          No cabs match your filters
        </p>
        <p className="mt-2 text-sm text-brand-muted">
          Try changing vehicle type, AC preference or seating capacity.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {cabs.map((cab) => (
        <li key={cab.id}>
          <CabCard
            cab={cab}
            onViewDetails={onViewDetails}
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
  );
}
