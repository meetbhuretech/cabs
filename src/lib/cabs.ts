import { cabFleet } from "@/data/vehicles";
import type {
  AcFilter,
  CabSearchParams,
  CabSortOption,
  CabVehicle,
  CategoryFilter,
  SeatFilter,
  TripTab,
  TripTypeParam,
} from "@/types";

export function tripTabToParam(tab: TripTab): TripTypeParam {
  switch (tab) {
    case "One Way":
      return "one-way";
    case "Round Trip":
      return "round-trip";
    case "Local":
      return "local";
    case "Airport":
      return "airport";
    default:
      return "one-way";
  }
}

export function tripParamToLabel(tripType: TripTypeParam): TripTab {
  switch (tripType) {
    case "one-way":
      return "One Way";
    case "round-trip":
      return "Round Trip";
    case "local":
      return "Local";
    case "airport":
      return "Airport";
    default:
      return "One Way";
  }
}

export function parseTripType(value: string | null): TripTypeParam {
  if (
    value === "one-way" ||
    value === "round-trip" ||
    value === "local" ||
    value === "airport"
  ) {
    return value;
  }
  return "one-way";
}

export function parseCabSearchParams(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): CabSearchParams {
  const read = (key: string) => {
    if (params instanceof URLSearchParams) {
      return params.get(key) ?? "";
    }
    const value = params[key];
    if (Array.isArray(value)) return value[0] ?? "";
    return value ?? "";
  };

  return {
    from: read("from") || "Surat",
    to: read("to") || "Destination",
    date: read("date") || "",
    time: read("time") || "",
    passengers: read("passengers") || "1",
    tripType: parseTripType(read("tripType")),
  };
}

export function buildCabsUrl(search: Partial<CabSearchParams>): string {
  const query = new URLSearchParams();
  if (search.from) query.set("from", search.from);
  if (search.to) query.set("to", search.to);
  if (search.date) query.set("date", search.date);
  if (search.time) query.set("time", search.time);
  if (search.passengers) query.set("passengers", search.passengers);
  if (search.tripType) query.set("tripType", search.tripType);
  const qs = query.toString();
  return qs ? `/cabs?${qs}` : "/cabs";
}

function matchesSeatFilter(seats: number, filter: SeatFilter): boolean {
  switch (filter) {
    case "4":
      return seats === 4;
    case "6":
      return seats === 6;
    case "7":
      return seats === 7;
    case "12":
      return seats >= 12;
    default:
      return true;
  }
}

export function filterAndSortCabs(options: {
  category: CategoryFilter;
  ac: AcFilter;
  seats: SeatFilter;
  sort: CabSortOption;
  passengers?: number;
  fleet?: CabVehicle[];
}): CabVehicle[] {
  const {
    category,
    ac,
    seats,
    sort,
    passengers = 1,
    fleet = cabFleet,
  } = options;

  let results = fleet.filter((cab) => {
    if (category !== "all" && cab.category !== category) return false;
    if (ac === "ac" && !cab.ac) return false;
    if (ac === "non-ac" && cab.ac) return false;
    if (!matchesSeatFilter(cab.seats, seats)) return false;
    if (cab.seats < passengers) return false;
    return true;
  });

  results = [...results].sort((a, b) => {
    if (sort === "lowest") return a.pricePerKm - b.pricePerKm;
    if (sort === "highest") return b.pricePerKm - a.pricePerKm;

    const score = (cab: CabVehicle) =>
      (cab.recommended ? 2 : 0) + (cab.popular ? 1 : 0);
    const byScore = score(b) - score(a);
    if (byScore !== 0) return byScore;
    return a.pricePerKm - b.pricePerKm;
  });

  return results;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDisplayDate(date: string): string {
  if (!date) return "Not set";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDisplayTime(time: string): string {
  if (!time) return "Not set";
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}
