"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookingLocation } from "@/types";

type Props = {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  locations: BookingLocation[];
  value: string;
  onChange: (value: string) => void;
  excludeValue?: string;
};

function isExcluded(location: BookingLocation, excludeValue?: string) {
  if (!excludeValue?.trim()) return false;
  return location.name.toLowerCase() === excludeValue.trim().toLowerCase();
}

function matchesQuery(location: BookingLocation, query: string) {
  const q = query.trim().toLowerCase();
  return (
    location.name.toLowerCase().includes(q) ||
    location.description.toLowerCase().includes(q) ||
    location.tag.toLowerCase().includes(q) ||
    location.city.toLowerCase().includes(q)
  );
}

export function LocationAutocomplete({
  id,
  name,
  label,
  placeholder = "Search location",
  locations,
  value,
  onChange,
  excludeValue,
}: Props) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  /** When true, show the browse list instead of filtering by the current value. */
  const [browsing, setBrowsing] = useState(true);
  const [highlight, setHighlight] = useState(0);

  const suggestions = useMemo(() => {
    const available = locations.filter(
      (location) => !isExcluded(location, excludeValue),
    );
    const q = value.trim().toLowerCase();
    const exactMatch = available.some(
      (location) => location.name.toLowerCase() === q,
    );

    // On click/focus (browsing), or empty / already-selected value → show popular (or all)
    if (browsing || !q || exactMatch) {
      const popular = available.filter((location) => location.isPopular);
      return (popular.length > 0 ? popular : available).slice(0, 12);
    }

    return available.filter((location) => matchesQuery(location, q)).slice(0, 8);
  }, [locations, value, excludeValue, browsing]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    setHighlight(0);
  }, [suggestions, open]);

  function openDropdown() {
    setBrowsing(true);
    setOpen(true);
  }

  function selectLocation(location: BookingLocation) {
    onChange(location.name);
    setBrowsing(true);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
      openDropdown();
      return;
    }
    if (!open) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((index) =>
        suggestions.length === 0 ? 0 : (index + 1) % suggestions.length,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) =>
        suggestions.length === 0
          ? 0
          : (index - 1 + suggestions.length) % suggestions.length,
      );
    } else if (event.key === "Enter" && suggestions[highlight]) {
      event.preventDefault();
      selectLocation(suggestions[highlight]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative z-20 min-w-0">
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-semibold text-brand-navy"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-brand-primary">
          <MapPin className="h-4 w-4" aria-hidden />
        </span>
        <input
          id={id}
          name={name}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value);
            setBrowsing(false);
            setOpen(true);
          }}
          onFocus={openDropdown}
          onClick={openDropdown}
          onKeyDown={onKeyDown}
          className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-[15px] text-brand-text transition-all placeholder:text-slate-400 hover:border-slate-300 focus:cursor-text focus:border-brand-primary focus:shadow-[0_0_0_3px_rgba(11,94,215,0.12)] focus:outline-none"
        />
      </div>

      {open && (
        <div
          id={listId}
          role="listbox"
          className="absolute top-full left-0 z-50 mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-[0_12px_40px_rgba(15,23,42,0.18)]"
        >
          {suggestions.length === 0 ? (
            <p className="px-3 py-3 text-sm text-slate-500">
              No matching locations. Keep typing your place name.
            </p>
          ) : (
            suggestions.map((location, index) => {
              const active = index === highlight;
              return (
                <button
                  key={location.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setHighlight(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectLocation(location);
                  }}
                  className={cn(
                    "flex w-full flex-col gap-0.5 px-3 py-2.5 text-left transition-colors",
                    active ? "bg-brand-primary/8" : "hover:bg-slate-50",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm font-semibold leading-snug",
                        active ? "text-brand-primary" : "text-brand-navy",
                      )}
                    >
                      {location.name}
                    </span>
                    <span className="shrink-0 rounded-full border border-brand-primary/35 bg-brand-primary/5 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-brand-primary uppercase">
                      {location.tag}
                    </span>
                  </div>
                  <span className="text-xs leading-snug text-slate-500">
                    {location.description}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
