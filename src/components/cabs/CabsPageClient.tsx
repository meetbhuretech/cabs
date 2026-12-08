"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Container, Modal } from "@/components/ui";
import { filterAndSortCabs, parseCabSearchParams } from "@/lib/cabs";
import type { BookingLocation, CabVehicle } from "@/types";
import { BookingCheckoutForm } from "./BookingCheckoutForm";
import { CabDetails } from "./CabDetails";
import { CabFilters, type CabFilterState } from "./CabFilters";
import { CabList } from "./CabList";
import { CabSearchSummary } from "./CabSearchSummary";

type CabsPageClientProps = {
  /** Active fleet from the database (falls back to static data on the server). */
  fleet: CabVehicle[];
  locations: BookingLocation[];
};

export function CabsPageClient({ fleet, locations }: CabsPageClientProps) {
  const searchParams = useSearchParams();
  const search = useMemo(
    () => parseCabSearchParams(searchParams),
    [searchParams],
  );

  const [filters, setFilters] = useState<CabFilterState>({
    category: "all",
    ac: "all",
    seats: "all",
    sort: "recommended",
  });
  const [selectedDetails, setSelectedDetails] = useState<CabVehicle | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedCab, setSelectedCab] = useState<CabVehicle | null>(null);

  const passengerCount = Number.parseInt(search.passengers, 10) || 1;

  const cabs = useMemo(
    () =>
      filterAndSortCabs({
        category: filters.category,
        ac: filters.ac,
        seats: filters.seats,
        sort: filters.sort,
        passengers: passengerCount,
        fleet,
      }),
    [filters, passengerCount, fleet],
  );

  function handleViewDetails(cab: CabVehicle) {
    setSelectedDetails(cab);
    setDetailsOpen(true);
  }

  function handleSelect(cab: CabVehicle) {
    setDetailsOpen(false);
    setSelectedCab(cab);
  }

  return (
    <div className="bg-brand-bg pb-14 sm:pb-16">
      <Container className="pt-6 sm:pt-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
            Available cabs
          </h1>
          <p className="mt-1 text-sm text-brand-muted sm:text-base">
            Review vehicles that fit your trip details, then select a cab to
            continue booking.
          </p>
        </div>

        <CabSearchSummary search={search} locations={locations} />

        <div className="mt-6">
          <CabFilters
            value={filters}
            onChange={setFilters}
            resultCount={cabs.length}
          />
        </div>

        <div className="mt-6">
          <CabList
            cabs={cabs}
            onViewDetails={handleViewDetails}
            onSelect={handleSelect}
          />
        </div>
      </Container>

      <CabDetails
        cab={selectedDetails}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        onSelect={handleSelect}
      />

      <Modal
        open={Boolean(selectedCab)}
        onClose={() => setSelectedCab(null)}
        title="Complete your booking"
        className="max-w-lg"
      >
        {selectedCab && (
          <BookingCheckoutForm
            cab={selectedCab}
            search={search}
            onClose={() => setSelectedCab(null)}
          />
        )}
      </Modal>
    </div>
  );
}
