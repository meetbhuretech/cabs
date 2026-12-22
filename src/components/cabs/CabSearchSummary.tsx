"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Calendar,
  Clock,
  Search,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { LocationAutocomplete } from "@/components/booking/LocationAutocomplete";
import { Button, Input, Select, Tabs } from "@/components/ui";
import { passengerOptions, tripTabs } from "@/data/booking";
import { useToday } from "@/lib/use-today";
import {
  buildCabsUrl,
  tripParamToLabel,
  tripTabToParam,
} from "@/lib/cabs";
import type { BookingLocation, CabSearchParams, TripTab } from "@/types";

type CabSearchSummaryProps = {
  search: CabSearchParams;
  locations: BookingLocation[];
};

function normalizePlace(value: string) {
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === "destination") return "";
  return trimmed;
}

export function CabSearchSummary({ search, locations }: CabSearchSummaryProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TripTab>(
    tripParamToLabel(search.tripType),
  );
  const [from, setFrom] = useState(normalizePlace(search.from) || "Surat");
  const [to, setTo] = useState(normalizePlace(search.to));

  const today = useToday();
  const [date, setDate] = useState(search.date);

  // Keep in sync with the URL, but never keep a past date.
  useEffect(() => {
    setDate(
      today && search.date && search.date < today ? today : search.date,
    );
  }, [search.date, today]);

  useEffect(() => {
    setActiveTab(tripParamToLabel(search.tripType));
    setFrom(normalizePlace(search.from) || "Surat");
    setTo(normalizePlace(search.to));
  }, [search.from, search.to, search.tripType]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nextFrom =
      String(form.get("from") || "").trim() || from.trim() || "Surat";
    const nextTo = String(form.get("to") || "").trim() || to.trim();

    if (!nextTo) return;

    router.push(
      buildCabsUrl({
        from: nextFrom,
        to: nextTo,
        date: String(form.get("date") || ""),
        time: String(form.get("time") || ""),
        passengers: String(form.get("passengers") || "1"),
        tripType: tripTabToParam(activeTab),
      }),
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-brand-navy sm:text-lg">
            Trip details
          </h2>
          <p className="text-sm text-brand-muted">
            Edit pickup, destination, and timing anytime — then update results.
          </p>
        </div>
      </div>

      <Tabs
        items={tripTabs.map((tab) => ({ value: tab, label: tab }))}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Trip type"
        className="mb-4"
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <LocationAutocomplete
            id="cabs-from"
            name="from"
            label="Pickup"
            placeholder="Pickup location"
            locations={locations}
            value={from}
            onChange={setFrom}
            excludeValue={to}
          />
          <LocationAutocomplete
            id="cabs-to"
            name="to"
            label="Destination"
            placeholder="Drop location"
            locations={locations}
            value={to}
            onChange={setTo}
            excludeValue={from}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            id="cabs-date"
            name="date"
            type="date"
            label="Pickup Date"
            min={today || undefined}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            icon={<Calendar className="h-4 w-4" aria-hidden />}
          />
          <Input
            id="cabs-time"
            name="time"
            type="time"
            label="Pickup Time"
            defaultValue={search.time}
            key={`time-${search.time}`}
            icon={<Clock className="h-4 w-4" aria-hidden />}
          />
          <Select
            id="cabs-passengers"
            name="passengers"
            label="Passengers"
            defaultValue={
              Number.parseInt(search.passengers, 10) >= 5
                ? "5"
                : search.passengers || "1"
            }
            key={`passengers-${search.passengers}`}
            options={[...passengerOptions]}
            icon={<Users className="h-4 w-4" aria-hidden />}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          className="sm:w-auto"
          leftIcon={<Search className="h-4 w-4" aria-hidden />}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
        >
          Update Search
        </Button>
      </form>
    </div>
  );
}
