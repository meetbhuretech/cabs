import { randomBytes } from "crypto";
import {
  Prisma,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
  type TripType,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getBusinessTodayString, isPastDate } from "@/lib/dates";
import { calculateBookingPrice } from "@/lib/pricing";
import {
  createBookingSchema,
  normalizeTripType,
  type CreateBookingInput,
} from "@/lib/validation";

export class BookingError extends Error {
  readonly status: number;
  readonly publicMessage: string;

  constructor(publicMessage: string, status = 400) {
    super(publicMessage);
    this.name = "BookingError";
    this.status = status;
    this.publicMessage = publicMessage;
  }
}

function parseDateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new BookingError("Invalid date provided.");
  }
  return date;
}

/** Placeholder km for outstation trips that are not in the Route catalog. */
const CUSTOM_ROUTE_DEFAULT_KM = 100;

function normalizeCity(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function cityKey(value: string): string {
  return normalizeCity(value)
    .toLowerCase()
    .replace(/,.*$/, "")
    .trim();
}

function citiesMatch(a: string, b: string): boolean {
  const left = cityKey(a);
  const right = cityKey(b);
  return Boolean(left && right && left === right);
}

async function placeAliases(place: string): Promise<string[]> {
  const normalized = normalizeCity(place);
  const aliases = new Set<string>([normalized]);
  const locations = await prisma.location.findMany({
    where: {
      isActive: true,
      OR: [
        { name: { equals: normalized, mode: "insensitive" } },
        { city: { equals: normalized, mode: "insensitive" } },
      ],
    },
    select: { name: true, city: true },
    take: 8,
  });
  for (const location of locations) {
    aliases.add(location.name);
    aliases.add(location.city);
  }
  return [...aliases];
}

export function generateBookingNumber(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `CAB-${year}${month}${day}-${suffix}`;
}

async function createUniqueBookingNumber(maxAttempts = 5): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const bookingNumber = generateBookingNumber();
    const existing = await prisma.booking.findUnique({
      where: { bookingNumber },
      select: { id: true },
    });
    if (!existing) return bookingNumber;
  }
  throw new BookingError(
    "Unable to create booking right now. Please try again.",
    500,
  );
}

async function resolveDistanceKm(input: {
  pickupLocation: string;
  destination: string;
  tripType: TripType;
  distanceKm?: number;
}): Promise<{ distanceKm: number; estimatedToll: number }> {
  const from = normalizeCity(input.pickupLocation);
  const to = normalizeCity(input.destination);
  const fromAliases = await placeAliases(from);
  const toAliases = await placeAliases(to);

  const routes = await prisma.route.findMany({
    where: { isActive: true },
  });

  const matched = routes.find((route) => {
    const forward =
      fromAliases.some((alias) => citiesMatch(route.fromCity, alias)) &&
      toAliases.some((alias) => citiesMatch(route.toCity, alias));
    const reverse =
      fromAliases.some((alias) => citiesMatch(route.toCity, alias)) &&
      toAliases.some((alias) => citiesMatch(route.fromCity, alias));
    return forward || reverse;
  });

  if (matched) {
    return {
      distanceKm: Number(matched.distanceKm),
      estimatedToll: Number(matched.estimatedToll),
    };
  }

  if (input.tripType === "LOCAL" || citiesMatch(from, to)) {
    const localDistance = input.distanceKm ?? 20;
    if (localDistance < 1 || localDistance > 80) {
      throw new BookingError(
        "Local trip distance must be between 1 and 80 km.",
      );
    }
    return { distanceKm: localDistance, estimatedToll: 0 };
  }

  if (input.tripType === "AIRPORT") {
    const airportDistance = input.distanceKm ?? 25;
    if (airportDistance < 5 || airportDistance > 120) {
      throw new BookingError(
        "Airport transfer distance must be between 5 and 120 km.",
      );
    }
    return { distanceKm: airportDistance, estimatedToll: 0 };
  }

  if (typeof input.distanceKm === "number") {
    if (input.distanceKm < 10 || input.distanceKm > 2000) {
      throw new BookingError(
        "Custom route distance must be between 10 and 2000 km.",
      );
    }
    return { distanceKm: input.distanceKm, estimatedToll: 0 };
  }

  // Any selected pickup/destination can be booked. Catalog routes only
  // improve the distance estimate; the desk confirms the final fare.
  return { distanceKm: CUSTOM_ROUTE_DEFAULT_KM, estimatedToll: 0 };
}

export type CreatedBookingResult = {
  booking: Booking;
  pricing: ReturnType<typeof calculateBookingPrice>;
  created: boolean;
};

/** Extra controls available only to admin desk (manual) bookings. */
export type ManualBookingOptions = {
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  /** When set, replaces the calculated fare with this all-inclusive total. */
  totalAmount?: number;
};

export async function createBooking(
  rawInput: unknown,
  options?: { manual?: ManualBookingOptions },
): Promise<CreatedBookingResult> {
  const manual = options?.manual;
  const parsed = createBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid booking details.";
    throw new BookingError(message, 400);
  }

  const input: CreateBookingInput = parsed.data;
  const tripType = normalizeTripType(input.tripType);

  // Customers can only book today or a future date (admin manual bookings may backfill).
  if (!manual && isPastDate(input.pickupDate, getBusinessTodayString())) {
    throw new BookingError(
      "Pickup date cannot be in the past. Please choose today or a future date.",
      400,
    );
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: {
      isActive: true,
      OR: [{ id: input.vehicleId }, { slug: input.vehicleId }],
    },
  });

  if (!vehicle) {
    throw new BookingError("Selected vehicle is not available.", 404);
  }

  if (input.passengers > vehicle.seats) {
    throw new BookingError(
      `This vehicle supports up to ${vehicle.seats} passengers.`,
    );
  }

  const { distanceKm, estimatedToll } = await resolveDistanceKm({
    pickupLocation: input.pickupLocation,
    destination: input.destination,
    tripType,
    distanceKm: input.distanceKm,
  });

  const calculatedPricing = calculateBookingPrice({
    vehicle: {
      pricePerKm: Number(vehicle.pricePerKm),
      minFare: Number(vehicle.minFare),
    },
    distanceKm,
    tripType,
    estimatedToll,
  });

  // A manual fare replaces the whole breakdown with a single all-inclusive total.
  const pricing: typeof calculatedPricing =
    manual?.totalAmount !== undefined
      ? {
          ...calculatedPricing,
          baseFare: manual.totalAmount,
          driverAllowance: 0,
          tollCharges: 0,
          parkingCharges: 0,
          totalAmount: manual.totalAmount,
        }
      : calculatedPricing;

  const pickupDate = parseDateOnly(input.pickupDate);
  const pickupLocation = normalizeCity(input.pickupLocation);
  const destination = normalizeCity(input.destination);
  const customerEmail = input.customerEmail.toLowerCase();

  // Prevent duplicate pending bookings from double-submit / retries.
  // Desk bookings are deliberate, so they skip this check.
  const duplicateWindowStart = new Date(Date.now() - 10 * 60 * 1000);
  const existingPending = manual
    ? null
    : await prisma.booking.findFirst({
        where: {
          customerEmail,
          customerPhone: input.customerPhone,
          pickupLocation,
          destination,
          pickupDate,
          pickupTime: input.pickupTime,
          vehicleId: vehicle.id,
          tripType,
          bookingStatus: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
          paymentStatus: { in: ["CREATED", "PENDING", "FAILED"] },
          createdAt: { gte: duplicateWindowStart },
        },
        orderBy: { createdAt: "desc" },
      });

  if (existingPending) {
    return {
      booking: existingPending,
      created: false,
      pricing: {
        distanceKm: Number(existingPending.distanceKm),
        pricePerKm: Number(existingPending.pricePerKm),
        billableKm:
          existingPending.tripType === "ROUND_TRIP"
            ? Number(existingPending.distanceKm) * 2
            : Number(existingPending.distanceKm),
        baseFare: Number(existingPending.baseFare),
        driverAllowance: Number(existingPending.driverAllowance),
        tollCharges: Number(existingPending.tollCharges),
        parkingCharges: Number(existingPending.parkingCharges),
        totalAmount: Number(existingPending.totalAmount),
      },
    };
  }

  const bookingNumber = await createUniqueBookingNumber();

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingNumber,
          customerName: input.customerName,
          customerEmail,
          customerPhone: input.customerPhone,
          pickupLocation,
          destination,
          pickupDate,
          pickupTime: input.pickupTime,
          returnDate: input.returnDate ? parseDateOnly(input.returnDate) : null,
          returnTime: input.returnTime ?? null,
          tripType,
          passengers: input.passengers,
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          distanceKm: new Prisma.Decimal(pricing.distanceKm),
          pricePerKm: new Prisma.Decimal(pricing.pricePerKm),
          baseFare: new Prisma.Decimal(pricing.baseFare),
          driverAllowance: new Prisma.Decimal(pricing.driverAllowance),
          tollCharges: new Prisma.Decimal(pricing.tollCharges),
          parkingCharges: new Prisma.Decimal(pricing.parkingCharges),
          totalAmount: new Prisma.Decimal(pricing.totalAmount),
          paymentStatus: manual?.paymentStatus ?? "CREATED",
          bookingStatus: manual?.bookingStatus ?? "CONFIRMED",
        },
      });

      await tx.payment.create({
        data: {
          bookingId: created.id,
          amount: new Prisma.Decimal(pricing.totalAmount),
          currency: "INR",
          status: manual?.paymentStatus ?? "CREATED",
          method: manual ? "Manual (admin desk)" : undefined,
        },
      });

      return created;
    });

    return { booking, pricing, created: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new BookingError(
        "Unable to create booking right now. Please try again.",
        409,
      );
    }
    throw error;
  }
}

export function serializeBooking(booking: Booking) {
  return {
    id: booking.id,
    bookingNumber: booking.bookingNumber,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone,
    pickupLocation: booking.pickupLocation,
    destination: booking.destination,
    pickupDate: booking.pickupDate.toISOString().slice(0, 10),
    pickupTime: booking.pickupTime,
    returnDate: booking.returnDate
      ? booking.returnDate.toISOString().slice(0, 10)
      : null,
    returnTime: booking.returnTime,
    tripType: booking.tripType,
    passengers: booking.passengers,
    vehicleId: booking.vehicleId,
    vehicleName: booking.vehicleName,
    distanceKm: Number(booking.distanceKm),
    pricePerKm: Number(booking.pricePerKm),
    baseFare: Number(booking.baseFare),
    driverAllowance: Number(booking.driverAllowance),
    tollCharges: Number(booking.tollCharges),
    parkingCharges: Number(booking.parkingCharges),
    totalAmount: Number(booking.totalAmount),
    paymentStatus: booking.paymentStatus,
    bookingStatus: booking.bookingStatus,
    createdAt: booking.createdAt.toISOString(),
  };
}
