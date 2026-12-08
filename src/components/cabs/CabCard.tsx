import Image from "next/image";
import {
  Briefcase,
  Car,
  Fuel,
  Snowflake,
  Users,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { formatCurrency } from "@/lib/cabs";
import type { CabVehicle } from "@/types";

type CabCardProps = {
  cab: CabVehicle;
  onViewDetails: (cab: CabVehicle) => void;
  onSelect: (cab: CabVehicle) => void;
};

export function CabCard({ cab, onViewDetails, onSelect }: CabCardProps) {
  return (
    <article className="card-bold overflow-hidden rounded-2xl border border-brand-primary/15 bg-white transition-all">
      <div className="grid min-w-0 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative flex min-h-[160px] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-navy via-[#0B5ED7] to-[#2563EB] md:min-h-full">
          {cab.imageUrl ? (
            <Image
              src={cab.imageUrl}
              alt={cab.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 220px"
            />
          ) : (
            <Car className="h-14 w-14 animate-float text-white/90" aria-hidden />
          )}
          <span className="absolute bottom-3 left-3 rounded-lg bg-black/40 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {cab.imageLabel}
          </span>
          {cab.popular && (
            <span className="absolute top-3 left-3">
              <Badge variant="default">Popular</Badge>
            </span>
          )}
        </div>

        <div className="flex flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-brand-ink">{cab.name}</h3>
              <p className="mt-1 text-sm text-brand-muted">{cab.category}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-brand-primary">
                {formatCurrency(cab.pricePerKm)}
                <span className="text-sm font-semibold text-brand-muted">
                  /km
                </span>
              </p>
              <p className="text-xs text-brand-muted">
                Min. {formatCurrency(cab.minFare)}
              </p>
            </div>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <li className="flex items-center gap-1.5 text-sm text-brand-text">
              <Users className="h-4 w-4 text-brand-primary" aria-hidden />
              {cab.seats} seats
            </li>
            <li className="flex items-center gap-1.5 text-sm text-brand-text">
              <Briefcase className="h-4 w-4 text-brand-primary" aria-hidden />
              {cab.luggage}
            </li>
            <li className="flex items-center gap-1.5 text-sm text-brand-text">
              <Snowflake className="h-4 w-4 text-brand-primary" aria-hidden />
              {cab.ac ? "AC" : "Non-AC"}
            </li>
            <li className="flex items-center gap-1.5 text-sm text-brand-text">
              <Fuel className="h-4 w-4 text-brand-primary" aria-hidden />
              {cab.fuel}
            </li>
          </ul>

          <div className="mt-5 flex flex-col gap-2 sm:mt-auto sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="md"
              fullWidth
              className="sm:w-auto"
              onClick={() => onViewDetails(cab)}
            >
              View Details
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              fullWidth
              className="sm:w-auto"
              onClick={() => onSelect(cab)}
            >
              Select Cab
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
