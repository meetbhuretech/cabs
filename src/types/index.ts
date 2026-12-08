export type NavLink = {
  label: string;
  href: string;
};

export type TripTab = "One Way" | "Round Trip" | "Local" | "Airport";

export type TrustItem = {
  id: string;
  label: string;
  description?: string;
};

export type StepItem = {
  id: string;
  step: number;
  title: string;
  description: string;
};

export type ServiceSlug =
  | "local"
  | "outstation"
  | "airport"
  | "corporate"
  | "wedding"
  | "group";

export type ServiceItem = {
  id: ServiceSlug;
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  heroTitle: string;
  heroDescription: string;
  highlights: string[];
  idealFor: string[];
  inclusions: string[];
};

export type VehicleItem = {
  id: string;
  name: string;
  capacity: string;
  bestFor: string;
  luggage?: string;
  /** Public URL of the uploaded vehicle photo, when available. */
  imageUrl?: string | null;
};

export type VehicleCategory =
  | "Hatchback"
  | "Sedan"
  | "SUV"
  | "MPV"
  | "Tempo Traveller"
  | "Bus";

export type FuelType = "Petrol" | "Diesel" | "CNG";

export type CabVehicle = {
  id: string;
  /** Database id when the cab comes from Prisma (used by admin links). */
  dbId?: string;
  name: string;
  category: VehicleCategory;
  seats: number;
  luggage: string;
  ac: boolean;
  fuel: FuelType;
  pricePerKm: number;
  minFare: number;
  popular?: boolean;
  recommended?: boolean;
  imageLabel: string;
  /** Public URL of the uploaded vehicle photo, when available. */
  imageUrl?: string | null;
  description: string;
  features: string[];
};

export type TripTypeParam = "one-way" | "round-trip" | "local" | "airport";

export type CabSearchParams = {
  from: string;
  to: string;
  date: string;
  time: string;
  passengers: string;
  tripType: TripTypeParam;
};

export type CabSortOption = "recommended" | "lowest" | "highest";

export type AcFilter = "all" | "ac" | "non-ac";

export type SeatFilter = "all" | "4" | "6" | "7" | "12";

export type CategoryFilter = "all" | VehicleCategory;

export type RouteItem = {
  id: string;
  from: string;
  to: string;
  distance: string;
  duration: string;
  notes?: string;
};

/** Location shown in homepage From / To autocomplete. */
export type BookingLocation = {
  id: string;
  name: string;
  description: string;
  tag: string;
  type:
    | "CITY"
    | "AREA"
    | "LANDMARK"
    | "AIRPORT"
    | "TOURIST"
    | "PILGRIMAGE"
    | "HILL_STATION"
    | "OTHER";
  city: string;
  state: string;
  isPopular: boolean;
};

export type WhyChooseItem = {
  id: string;
  title: string;
  description: string;
};

export type TestimonialItem = {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
};

export type GalleryItem = {
  id: string;
  label: string;
  aspect: "square" | "wide" | "tall";
  image?: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category?: string;
};

export type PolicySection = {
  heading: string;
  paragraphs: string[];
};

export type PolicyDocument = {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: PolicySection[];
};

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "white";
export type ButtonSize = "sm" | "md" | "lg";
