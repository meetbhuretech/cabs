import type { TripType } from "@prisma/client";

export type PricingVehicleInput = {
  pricePerKm: number;
  minFare: number;
};

export type PricingRouteInput = {
  distanceKm: number;
  estimatedToll: number;
};

export type PricingInput = {
  vehicle: PricingVehicleInput;
  distanceKm: number;
  tripType: TripType;
  estimatedToll?: number;
};

export type PricingBreakdown = {
  distanceKm: number;
  pricePerKm: number;
  billableKm: number;
  baseFare: number;
  driverAllowance: number;
  tollCharges: number;
  parkingCharges: number;
  totalAmount: number;
};

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Server-side fare calculation only.
 * Never accept totals, fares, or pricePerKm from the browser.
 */
export function calculateBookingPrice(input: PricingInput): PricingBreakdown {
  const pricePerKm = Number(input.vehicle.pricePerKm);
  const minFare = Number(input.vehicle.minFare);
  const distanceKm = Number(input.distanceKm);

  if (!Number.isFinite(pricePerKm) || pricePerKm <= 0) {
    throw new Error("Invalid vehicle pricing configuration.");
  }

  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new Error("Invalid trip distance.");
  }

  const billableKm =
    input.tripType === "ROUND_TRIP" ? distanceKm * 2 : distanceKm;

  const distanceFare = pricePerKm * billableKm;
  const baseFare = roundMoney(Math.max(distanceFare, minFare));

  let driverAllowance = 0;
  if (input.tripType === "ROUND_TRIP") {
    driverAllowance = billableKm > 300 ? 500 : 300;
  } else if (input.tripType === "ONE_WAY" && billableKm >= 150) {
    driverAllowance = 250;
  } else if (input.tripType === "AIRPORT") {
    driverAllowance = 150;
  }

  const tollCharges = roundMoney(
    Math.max(0, Number(input.estimatedToll ?? 0)) *
      (input.tripType === "ROUND_TRIP" ? 2 : 1),
  );

  const parkingCharges =
    input.tripType === "AIRPORT" ? 100 : input.tripType === "LOCAL" ? 0 : 0;

  const totalAmount = roundMoney(
    baseFare + driverAllowance + tollCharges + parkingCharges,
  );

  return {
    distanceKm: roundMoney(distanceKm),
    pricePerKm: roundMoney(pricePerKm),
    billableKm: roundMoney(billableKm),
    baseFare,
    driverAllowance: roundMoney(driverAllowance),
    tollCharges,
    parkingCharges: roundMoney(parkingCharges),
    totalAmount,
  };
}
