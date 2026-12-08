import type { TripTab } from "@/types";

export const tripTabs: TripTab[] = [
  "One Way",
  "Round Trip",
  "Local",
  "Airport",
];

export const passengerOptions = [
  { value: "1", label: "1 Passenger" },
  { value: "2", label: "2 Passengers" },
  { value: "3", label: "3 Passengers" },
  { value: "4", label: "4 Passengers" },
  { value: "5", label: "5+ Passengers" },
] as const;
