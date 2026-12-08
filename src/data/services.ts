import type { ServiceItem, ServiceSlug } from "@/types";

export const services: ServiceItem[] = [
  {
    id: "local",
    title: "Local Taxi in Surat",
    shortTitle: "Local Taxi",
    description:
      "Point-to-point city rides for meetings, shopping, hospital visits and daily travel within Surat.",
    href: "/services/local",
    heroTitle: "Local taxi service across Surat",
    heroDescription:
      "Quick, comfortable city cabs for Adajan, Vesu, Varachha, Athwa, Ring Road and nearby localities — ideal for everyday errands and appointments.",
    highlights: [
      "Door-to-door pickups inside Surat",
      "Sedan and hatchback options for short hops",
      "Helpful for hospitals, markets and office visits",
    ],
    idealFor: [
      "Daily city commuting",
      "Doctor and hospital appointments",
      "Shopping and family errands",
      "Station and hotel transfers within city",
    ],
    inclusions: [
      "Verified local drivers",
      "Clean, AC vehicles",
      "Transparent local trip estimate",
      "Support for schedule changes",
    ],
  },
  {
    id: "outstation",
    title: "Outstation Cab Service",
    shortTitle: "Outstation Cab",
    description:
      "One-way and round-trip intercity travel with experienced drivers familiar with highway routes.",
    href: "/services/outstation",
    heroTitle: "Outstation cabs from Surat",
    heroDescription:
      "Plan one-way or round-trip journeys to Ahmedabad, Vadodara, Mumbai, Nashik and other cities with highway-ready cars and rested drivers.",
    highlights: [
      "One-way and round-trip options",
      "Innova, Crysta and MPV choices",
      "Clear toll and night-halt guidance",
    ],
    idealFor: [
      "Family weekend getaways",
      "Business travel between cities",
      "Temple and leisure trips",
      "Drop-only one-way journeys",
    ],
    inclusions: [
      "Experienced highway drivers",
      "Well-maintained outstation fleet",
      "Trip estimate before confirmation",
      "Round-the-clock booking support",
    ],
  },
  {
    id: "airport",
    title: "Airport Transfer",
    shortTitle: "Airport Transfer",
    description:
      "Timely drop and pickup for Surat Airport and nearby terminals, planned around your flight schedule.",
    href: "/services/airport",
    heroTitle: "Surat airport cab transfers",
    heroDescription:
      "On-time airport drops and pickups planned around your flight, with buffer time for traffic and check-in so you travel without last-minute rush.",
    highlights: [
      "Flight-aware scheduling",
      "Meet-and-greet style pickups on request",
      "Early morning and late-night coverage",
    ],
    idealFor: [
      "Domestic flight departures",
      "Arrival pickups to home or hotel",
      "Family airport drops with luggage",
      "Corporate guest airport transfers",
    ],
    inclusions: [
      "Punctual pickup window",
      "Luggage-friendly vehicles",
      "Live coordination support",
      "Fixed route clarity for airport runs",
    ],
  },
  {
    id: "corporate",
    title: "Corporate Travel",
    shortTitle: "Corporate Travel",
    description:
      "Reliable staff and guest transfers for offices, plant visits and business travel programmes.",
    href: "/services/corporate",
    heroTitle: "Corporate cab solutions",
    heroDescription:
      "Dependable staff shuttles, guest pickups and plant-visit transfers for companies across Surat and South Gujarat industrial corridors.",
    highlights: [
      "Guest and employee transfers",
      "Invoice-friendly booking support",
      "Consistent chauffeur standards",
    ],
    idealFor: [
      "Employee point-to-point travel",
      "Client and vendor pickups",
      "Plant and warehouse visits",
      "Multi-day business itineraries",
    ],
    inclusions: [
      "Professional drivers",
      "Executive sedan and Innova options",
      "Centralised booking coordination",
      "Priority support for account travel",
    ],
  },
  {
    id: "wedding",
    title: "Wedding Car Rental",
    shortTitle: "Wedding Car Rental",
    description:
      "Decor-ready cars for wedding ceremonies, family functions and special occasion processions.",
    href: "/services/wedding",
    heroTitle: "Wedding and event car rental",
    heroDescription:
      "Well-presented cars for pheras, receptions and family functions — available for decoration and timed around your ceremony schedule.",
    highlights: [
      "Premium car categories",
      "Decoration-friendly vehicles",
      "Multiple pickup points for baraat & family",
    ],
    idealFor: [
      "Bride and groom processions",
      "Family wedding logistics",
      "Reception guest transfers",
      "Engagement and reception events",
    ],
    inclusions: [
      "Clean, presentation-ready cars",
      "Flexible event timing support",
      "Extra vehicles for guests on request",
      "Dedicated event coordinator contact",
    ],
  },
  {
    id: "group",
    title: "Group Travel",
    shortTitle: "Group Travel",
    description:
      "Comfortable multi-seat vehicles for family trips, pilgrimages and group outings of any size.",
    href: "/services",
    heroTitle: "Group travel and bulk seating",
    heroDescription:
      "Tempo Travellers and luxury buses for pilgrimages, office outings and large family journeys with space for people and luggage.",
    highlights: [
      "12–17 seater Tempo options",
      "Luxury bus for larger groups",
      "Ideal for pilgrimages and events",
    ],
    idealFor: [
      "Temple and pilgrimage tours",
      "Office team outings",
      "Large family functions",
      "College and community trips",
    ],
    inclusions: [
      "Spacious seating layouts",
      "Experienced group-tour drivers",
      "Customised stop planning",
      "Support for multi-day itineraries",
    ],
  },
];

export const serviceDetailSlugs: ServiceSlug[] = [
  "local",
  "outstation",
  "airport",
  "corporate",
  "wedding",
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return services.find((service) => service.id === slug);
}

export function getServiceDetailPages(): ServiceItem[] {
  return services.filter((service) =>
    serviceDetailSlugs.includes(service.id),
  );
}
