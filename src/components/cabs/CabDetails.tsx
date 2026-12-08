import Image from "next/image";
import type { ReactNode } from "react";
import {
  Briefcase,
  Check,
  Fuel,
  Snowflake,
  Users,
} from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { formatCurrency } from "@/lib/cabs";
import type { CabVehicle } from "@/types";

type CabDetailsProps = {
  cab: CabVehicle | null;
  open: boolean;
  onClose: () => void;
  onSelect: (cab: CabVehicle) => void;
};

export function CabDetails({ cab, open, onClose, onSelect }: CabDetailsProps) {
  if (!cab) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={cab.name}
      className="max-w-lg"
    >
      <div className="space-y-5">
        {cab.imageUrl && (
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-brand-light">
            <Image
              src={cab.imageUrl}
              alt={cab.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 512px"
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand-secondary">
            {cab.category}
          </span>
          {cab.popular && (
            <span className="rounded-lg bg-brand-primary px-2.5 py-1 text-xs font-semibold text-white">
              Popular
            </span>
          )}
          {cab.recommended && (
            <span className="rounded-lg bg-brand-success/10 px-2.5 py-1 text-xs font-semibold text-brand-success">
              Recommended
            </span>
          )}
        </div>

        <p className="text-sm leading-relaxed text-brand-muted">
          {cab.description}
        </p>

        <dl className="grid grid-cols-2 gap-3">
          <Detail
            icon={<Users className="h-4 w-4" aria-hidden />}
            label="Seats"
            value={`${cab.seats} passengers`}
          />
          <Detail
            icon={<Briefcase className="h-4 w-4" aria-hidden />}
            label="Luggage"
            value={cab.luggage}
          />
          <Detail
            icon={<Snowflake className="h-4 w-4" aria-hidden />}
            label="Climate"
            value={cab.ac ? "Air conditioned" : "Non-AC"}
          />
          <Detail
            icon={<Fuel className="h-4 w-4" aria-hidden />}
            label="Fuel"
            value={cab.fuel}
          />
        </dl>

        <div className="rounded-xl bg-brand-bg px-4 py-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-brand-muted">Price / km</p>
              <p className="text-xl font-extrabold text-brand-primary">
                {formatCurrency(cab.pricePerKm)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-brand-muted">Minimum fare</p>
              <p className="text-lg font-bold text-brand-navy">
                {formatCurrency(cab.minFare)}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-brand-navy">Included comforts</p>
          <ul className="mt-2 space-y-2">
            {cab.features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2 text-sm text-brand-muted"
              >
                <Check
                  className="h-4 w-4 text-brand-success"
                  strokeWidth={2.5}
                  aria-hidden
                />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            size="lg"
            fullWidth
            onClick={onClose}
          >
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => onSelect(cab)}
          >
            Select This Cab
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-brand-muted">
        <span className="text-brand-primary">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-brand-navy">{value}</dd>
    </div>
  );
}
