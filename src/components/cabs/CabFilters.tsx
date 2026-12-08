"use client";

import { Filter, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, Modal } from "@/components/ui";
import {
  seatFilterOptions,
  sortOptions,
  vehicleCategories,
} from "@/data/vehicles";
import { cn } from "@/lib/utils";
import type { AcFilter, CabSortOption, CategoryFilter, SeatFilter } from "@/types";

export type CabFilterState = {
  category: CategoryFilter;
  ac: AcFilter;
  seats: SeatFilter;
  sort: CabSortOption;
};

type CabFiltersProps = {
  value: CabFilterState;
  onChange: (next: CabFilterState) => void;
  resultCount: number;
};

export function CabFilters({ value, onChange, resultCount }: CabFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  function update<K extends keyof CabFilterState>(
    key: K,
    nextValue: CabFilterState[K],
  ) {
    onChange({ ...value, [key]: nextValue });
  }

  return (
    <>
      {/* Category chips — horizontal scroll on mobile */}
      <div className="tabs-scroll flex gap-2 overflow-x-auto pb-1">
        {vehicleCategories.map((category) => {
          const active = value.category === category;
          const label = category === "all" ? "All Vehicles" : category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => update("category", category)}
              className={cn(
                "shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all sm:text-sm",
                active
                  ? "bg-brand-primary text-white shadow-sm"
                  : "bg-white text-brand-text ring-1 ring-slate-200 hover:bg-brand-light",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Desktop filters */}
      <div className="mt-4 hidden gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:grid lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <FilterGroup label="Climate">
          <div className="flex gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "ac", label: "AC" },
                { id: "non-ac", label: "Non-AC" },
              ] as const
            ).map((option) => (
              <Chip
                key={option.id}
                active={value.ac === option.id}
                onClick={() => update("ac", option.id)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup label="Seating">
          <select
            value={value.seats}
            onChange={(e) => update("seats", e.target.value as SeatFilter)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-text"
          >
            {seatFilterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterGroup>

        <FilterGroup label="Sort by">
          <select
            value={value.sort}
            onChange={(e) => update("sort", e.target.value as CabSortOption)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-text"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterGroup>

        <p className="pb-2 text-sm font-medium text-brand-muted">
          {resultCount} cab{resultCount === 1 ? "" : "s"} found
        </p>
      </div>

      {/* Mobile filter trigger */}
      <div className="mt-4 flex items-center justify-between gap-3 lg:hidden">
        <p className="text-sm font-medium text-brand-muted">
          {resultCount} cab{resultCount === 1 ? "" : "s"} found
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Filter className="h-4 w-4" aria-hidden />}
          onClick={() => setDrawerOpen(true)}
        >
          Filters & Sort
        </Button>
      </div>

      <Modal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filters & Sort"
        className="max-w-md"
      >
        <div className="space-y-5">
          <FilterGroup label="Climate">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "ac", label: "AC" },
                  { id: "non-ac", label: "Non-AC" },
                ] as const
              ).map((option) => (
                <Chip
                  key={option.id}
                  active={value.ac === option.id}
                  onClick={() => update("ac", option.id)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup label="Seating">
            <select
              value={value.seats}
              onChange={(e) => update("seats", e.target.value as SeatFilter)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-text"
            >
              {seatFilterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterGroup>

          <FilterGroup label="Sort by">
            <select
              value={value.sort}
              onChange={(e) => update("sort", e.target.value as CabSortOption)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-text"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterGroup>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<X className="h-4 w-4" aria-hidden />}
              onClick={() => {
                onChange({
                  category: "all",
                  ac: "all",
                  seats: "all",
                  sort: "recommended",
                });
              }}
            >
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => setDrawerOpen(false)}
            >
              Show {resultCount} cabs
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-semibold text-brand-navy">{label}</p>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl px-3 py-2 text-[13px] font-semibold transition-all",
        active
          ? "bg-brand-primary text-white"
          : "bg-slate-100 text-brand-text hover:bg-slate-200/80",
      )}
    >
      {children}
    </button>
  );
}
