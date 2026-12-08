import {
  FuelType,
  PrismaClient,
  VehicleCategory,
} from "@prisma/client";

const prisma = new PrismaClient();

const categoryMap: Record<string, VehicleCategory> = {
  Hatchback: VehicleCategory.HATCHBACK,
  Sedan: VehicleCategory.SEDAN,
  SUV: VehicleCategory.SUV,
  MPV: VehicleCategory.MPV,
  "Tempo Traveller": VehicleCategory.TEMPO_TRAVELLER,
  Bus: VehicleCategory.BUS,
};

const fuelMap: Record<string, FuelType> = {
  Petrol: FuelType.PETROL,
  Diesel: FuelType.DIESEL,
  CNG: FuelType.CNG,
};

const vehicles = [
  {
    slug: "swift-dzire-ac",
    name: "Swift Dzire",
    category: "Sedan",
    seats: 4,
    luggage: "2–3 medium bags",
    ac: true,
    fuel: "Petrol",
    pricePerKm: 12,
    minFare: 1499,
    popular: true,
    recommended: true,
    imageLabel: "Sedan",
    description:
      "A reliable AC sedan suited for city transfers and comfortable outstation drops for small groups.",
    features: ["AC cabin", "Music system", "Clean interiors", "Experienced driver"],
  },
  {
    slug: "etios-ac",
    name: "Toyota Etios",
    category: "Sedan",
    seats: 4,
    luggage: "3 medium bags",
    ac: true,
    fuel: "Petrol",
    pricePerKm: 13,
    minFare: 1599,
    popular: false,
    recommended: true,
    imageLabel: "Sedan",
    description:
      "Spacious sedan with strong luggage capacity for airport and intercity travel.",
    features: ["AC", "Boot space", "Smooth highway ride", "Phone charger"],
  },
  {
    slug: "wagonr-non-ac",
    name: "WagonR",
    category: "Hatchback",
    seats: 4,
    luggage: "2 small bags",
    ac: false,
    fuel: "CNG",
    pricePerKm: 9,
    minFare: 999,
    popular: false,
    recommended: false,
    imageLabel: "Hatchback",
    description:
      "Budget-friendly hatchback for short local trips when AC is optional.",
    features: ["CNG economy", "City-friendly size", "Quick pickup"],
  },
  {
    slug: "i20-ac",
    name: "Hyundai i20",
    category: "Hatchback",
    seats: 4,
    luggage: "2 small bags",
    ac: true,
    fuel: "Petrol",
    pricePerKm: 10,
    minFare: 1199,
    popular: true,
    recommended: false,
    imageLabel: "Hatchback",
    description:
      "Compact AC hatchback for daily city errands and light local travel.",
    features: ["AC", "Compact size", "Easy city navigation"],
  },
  {
    slug: "ertiga-ac",
    name: "Maruti Ertiga",
    category: "MPV",
    seats: 6,
    luggage: "3–4 bags",
    ac: true,
    fuel: "Petrol",
    pricePerKm: 15,
    minFare: 2199,
    popular: true,
    recommended: true,
    imageLabel: "MPV",
    description:
      "Family MPV with flexible seating for local outings and medium-distance trips.",
    features: ["6 seater", "AC", "Family-friendly cabin", "Sliding comfort"],
  },
  {
    slug: "carens-ac",
    name: "Kia Carens",
    category: "MPV",
    seats: 7,
    luggage: "4 bags",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 17,
    minFare: 2499,
    popular: false,
    recommended: true,
    imageLabel: "MPV",
    description:
      "Premium MPV option with refined comfort for families and small groups.",
    features: ["7 seater", "Premium cabin", "AC vents", "Highway comfort"],
  },
  {
    slug: "innova-ac",
    name: "Toyota Innova",
    category: "MPV",
    seats: 7,
    luggage: "4–5 bags",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 18,
    minFare: 2699,
    popular: true,
    recommended: false,
    imageLabel: "MPV",
    description:
      "Tried-and-tested Innova for dependable outstation and group travel.",
    features: ["7 seater", "Strong AC", "Reliable diesel engine", "Highway proven"],
  },
  {
    slug: "crysta-ac",
    name: "Innova Crysta",
    category: "MPV",
    seats: 7,
    luggage: "4–5 bags",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 20,
    minFare: 2999,
    popular: true,
    recommended: true,
    imageLabel: "MPV",
    description:
      "Executive Innova Crysta for corporate guests and premium outstation journeys.",
    features: ["Captain seats option", "Premium interiors", "Strong AC", "Quiet cabin"],
  },
  {
    slug: "xuv700-ac",
    name: "Mahindra XUV700",
    category: "SUV",
    seats: 6,
    luggage: "4 bags",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 22,
    minFare: 3299,
    popular: true,
    recommended: false,
    imageLabel: "SUV",
    description:
      "Premium SUV for travellers who want extra road presence and comfort.",
    features: ["SUV stance", "Powerful AC", "Highway stability", "Modern cabin"],
  },
  {
    slug: "scorpio-ac",
    name: "Mahindra Scorpio",
    category: "SUV",
    seats: 7,
    luggage: "4 bags",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 19,
    minFare: 2799,
    popular: false,
    recommended: false,
    imageLabel: "SUV",
    description:
      "Rugged SUV suited for highway routes and travellers needing taller seating.",
    features: ["High ground clearance", "7 seater", "AC", "Strong diesel pull"],
  },
  {
    slug: "tempo-12-ac",
    name: "Tempo Traveller 12 Seater",
    category: "Tempo Traveller",
    seats: 12,
    luggage: "Group luggage bay",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 24,
    minFare: 4999,
    popular: true,
    recommended: true,
    imageLabel: "Tempo",
    description:
      "Ideal for pilgrimages, office outings and medium group travel with luggage space.",
    features: ["12 seats", "Pushback comfort", "AC", "Dedicated luggage area"],
  },
  {
    slug: "tempo-17-ac",
    name: "Tempo Traveller 17 Seater",
    category: "Tempo Traveller",
    seats: 17,
    luggage: "Large luggage bay",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 28,
    minFare: 5999,
    popular: false,
    recommended: false,
    imageLabel: "Tempo",
    description:
      "Larger tempo option for extended family trips and group tours.",
    features: ["17 seats", "AC", "Tour-friendly layout", "Ample luggage"],
  },
  {
    slug: "tempo-12-non-ac",
    name: "Tempo Traveller 12 Seater (Non-AC)",
    category: "Tempo Traveller",
    seats: 12,
    luggage: "Group luggage bay",
    ac: false,
    fuel: "Diesel",
    pricePerKm: 20,
    minFare: 3999,
    popular: false,
    recommended: false,
    imageLabel: "Tempo",
    description:
      "Cost-effective group transport for daytime local or short regional journeys.",
    features: ["12 seats", "Budget friendly", "Group luggage space"],
  },
  {
    slug: "luxury-bus-ac",
    name: "Luxury Bus 27 Seater",
    category: "Bus",
    seats: 27,
    luggage: "Bulk luggage support",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 35,
    minFare: 9999,
    popular: true,
    recommended: false,
    imageLabel: "Bus",
    description:
      "Air-conditioned luxury bus for events, large groups and long-distance bulk travel.",
    features: ["27 seats", "AC coach", "Event ready", "Bulk luggage"],
  },
  {
    slug: "mini-bus-ac",
    name: "Mini Bus 20 Seater",
    category: "Bus",
    seats: 20,
    luggage: "Bulk luggage support",
    ac: true,
    fuel: "Diesel",
    pricePerKm: 32,
    minFare: 8499,
    popular: false,
    recommended: false,
    imageLabel: "Bus",
    description:
      "Compact coach option for wedding guest transfers and organised group movement.",
    features: ["20 seats", "AC", "Group coordination friendly"],
  },
] as const;

const routes = [
  {
    slug: "surat-ahmedabad",
    fromCity: "Surat",
    toCity: "Ahmedabad",
    distanceKm: 265,
    durationText: "Approx. 4–5 hrs",
    notes: "Popular for business meetings and family visits",
    estimatedToll: 320,
  },
  {
    slug: "surat-vadodara",
    fromCity: "Surat",
    toCity: "Vadodara",
    distanceKm: 150,
    durationText: "Approx. 2.5–3 hrs",
    notes: "Convenient same-day return option",
    estimatedToll: 180,
  },
  {
    slug: "surat-mumbai",
    fromCity: "Surat",
    toCity: "Mumbai",
    distanceKm: 280,
    durationText: "Approx. 5–6 hrs",
    notes: "Ideal for airport and city drop planning",
    estimatedToll: 450,
  },
  {
    slug: "surat-nashik",
    fromCity: "Surat",
    toCity: "Nashik",
    distanceKm: 265,
    durationText: "Approx. 5–6 hrs",
    notes: "Preferred for temple and weekend trips",
    estimatedToll: 280,
  },
  {
    slug: "surat-bharuch",
    fromCity: "Surat",
    toCity: "Bharuch",
    distanceKm: 70,
    durationText: "Approx. 1.5 hrs",
    notes: "Frequent industrial and plant visits",
    estimatedToll: 60,
  },
  {
    slug: "surat-ankleshwar",
    fromCity: "Surat",
    toCity: "Ankleshwar",
    distanceKm: 75,
    durationText: "Approx. 1.5–2 hrs",
    notes: "Common for factory and guest transfers",
    estimatedToll: 70,
  },
] as const;

async function main() {
  console.log("Seeding vehicles...");

  for (const vehicle of vehicles) {
    await prisma.vehicle.upsert({
      where: { slug: vehicle.slug },
      update: {
        name: vehicle.name,
        category: categoryMap[vehicle.category],
        seats: vehicle.seats,
        luggage: vehicle.luggage,
        ac: vehicle.ac,
        fuel: fuelMap[vehicle.fuel],
        pricePerKm: vehicle.pricePerKm,
        minFare: vehicle.minFare,
        popular: vehicle.popular,
        recommended: vehicle.recommended,
        imageLabel: vehicle.imageLabel,
        description: vehicle.description,
        features: [...vehicle.features],
        isActive: true,
      },
      create: {
        slug: vehicle.slug,
        name: vehicle.name,
        category: categoryMap[vehicle.category],
        seats: vehicle.seats,
        luggage: vehicle.luggage,
        ac: vehicle.ac,
        fuel: fuelMap[vehicle.fuel],
        pricePerKm: vehicle.pricePerKm,
        minFare: vehicle.minFare,
        popular: vehicle.popular,
        recommended: vehicle.recommended,
        imageLabel: vehicle.imageLabel,
        description: vehicle.description,
        features: [...vehicle.features],
        isActive: true,
      },
    });
  }

  console.log("Seeding routes...");

  for (const route of routes) {
    await prisma.route.upsert({
      where: { slug: route.slug },
      update: {
        fromCity: route.fromCity,
        toCity: route.toCity,
        distanceKm: route.distanceKm,
        durationText: route.durationText,
        notes: route.notes,
        estimatedToll: route.estimatedToll,
        isActive: true,
      },
      create: {
        slug: route.slug,
        fromCity: route.fromCity,
        toCity: route.toCity,
        distanceKm: route.distanceKm,
        durationText: route.durationText,
        notes: route.notes,
        estimatedToll: route.estimatedToll,
        isActive: true,
      },
    });
  }

  console.log(
    `Seed complete: ${vehicles.length} vehicles, ${routes.length} routes.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
