export const siteImages = {
  hero: {
    src: "/images/taxi-hero.jpg",
    alt: "White taxi cab ready for pickup in the city",
  },
  /** Fallback / default for inner-page banners */
  banner: {
    src: "/images/taxi-highway.jpg",
    alt: "Taxi cab on the highway",
  },
  bannerFleet: {
    src: "/images/taxi-sedan.jpg",
    alt: "Premium sedan taxi",
  },
  bannerAirport: {
    src: "/images/taxi-airport.jpg",
    alt: "Airport taxi transfer",
  },
  bannerCity: {
    src: "/images/taxi-hero.jpg",
    alt: "City taxi ready for pickup",
  },
  cta: {
    src: "/images/taxi-night.jpg",
    alt: "Night taxi ride through the city",
  },
  highway: {
    src: "/images/taxi-highway.jpg",
    alt: "Outstation taxi on the open road",
  },
  fleetSedan: {
    src: "/images/taxi-sedan.jpg",
    alt: "Comfort sedan taxi",
  },
  fleetSuv: {
    src: "/images/taxi-suv.jpg",
    alt: "Spacious SUV taxi",
  },
  airport: {
    src: "/images/taxi-airport.jpg",
    alt: "Airport transfer taxi",
  },
  city: {
    src: "/images/taxi-hero.jpg",
    alt: "City taxi cab",
  },
  night: {
    src: "/images/taxi-night.jpg",
    alt: "Night taxi journey",
  },
  /** Classic cab alternate */
  heroClassic: {
    src: "/images/taxi-sedan.jpg",
    alt: "Professional taxi cab",
  },
} as const;

/** Rotating taxi photos used across homepage section cards */
export const taxiGallery = [
  siteImages.fleetSedan,
  siteImages.fleetSuv,
  siteImages.airport,
  siteImages.highway,
  siteImages.night,
  siteImages.hero,
] as const;
