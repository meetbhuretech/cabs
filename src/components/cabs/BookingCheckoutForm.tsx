"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ContactActions } from "@/components/communication/ContactActions";
import { Button, Input } from "@/components/ui";
import { tripParamToLabel } from "@/lib/cabs";
import { getLocalTodayString, isPastDate } from "@/lib/dates";
import type { CabSearchParams, CabVehicle } from "@/types";

type BookingCheckoutFormProps = {
  cab: CabVehicle;
  search: CabSearchParams;
  onClose: () => void;
};

type ApiError = { success: false; error?: string };
type CreateBookingResponse = {
  success: true;
  data: {
    booking: { id: string; bookingNumber: string; totalAmount: number };
  };
};

export function BookingCheckoutForm({
  cab,
  search,
  onClose,
}: BookingCheckoutFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [customerName, setCustomerName] = useState("");

  const whatsappPrefill = useMemo(
    () => ({
      customerName: customerName || "Customer",
      pickupLocation: search.from,
      destination: search.to,
      pickupDate: search.date || "To be decided",
      pickupTime: search.time || "To be decided",
      passengers: search.passengers,
      vehicleName: cab.name,
      estimatedFare: null,
    }),
    [cab.name, customerName, search],
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (isPastDate(search.date, getLocalTodayString())) {
      setError(
        "Pickup date is in the past. Please update the pickup date in Trip details and search again.",
      );
      return;
    }

    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const nextCustomerName = String(form.get("customerName") || "").trim();
    const customerEmail = String(form.get("customerEmail") || "").trim();
    const customerPhone = String(form.get("customerPhone") || "").trim();
    setCustomerName(nextCustomerName);

    try {
      const bookingRes = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: nextCustomerName,
          customerEmail,
          customerPhone,
          pickupLocation: search.from,
          destination: search.to,
          pickupDate: search.date,
          pickupTime: search.time,
          tripType: search.tripType,
          passengers: Number(search.passengers) || 1,
          vehicleId: cab.id,
        }),
      });

      const bookingJson = (await bookingRes.json()) as
        | CreateBookingResponse
        | ApiError;

      if (!bookingRes.ok || !bookingJson.success) {
        throw new Error(
          !bookingJson.success
            ? bookingJson.error || "Unable to create booking."
            : "Unable to create booking.",
        );
      }

      router.push(
        `/booking/success?bookingNumber=${encodeURIComponent(
          bookingJson.data.booking.bookingNumber,
        )}`,
      );
    } catch (err) {
      setSubmitting(false);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl bg-brand-light px-4 py-3">
        <p className="font-semibold text-brand-navy">{cab.name}</p>
        <p className="mt-1 text-sm text-brand-muted">
          {search.from} → {search.to} · {tripParamToLabel(search.tripType)} ·{" "}
          {search.passengers} passenger{search.passengers === "1" ? "" : "s"}
        </p>
        <p className="mt-2 text-sm font-medium text-brand-navy">
          Ride confirmed after you submit. Our agent will call you to finalise
          the trip.
        </p>
      </div>

      <Input
        id="customerName"
        name="customerName"
        label="Full Name"
        placeholder="Your full name"
        autoComplete="name"
        required
        value={customerName}
        onChange={(e) => setCustomerName(e.target.value)}
      />
      <Input
        id="customerEmail"
        name="customerEmail"
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="email"
        required
      />
      <Input
        id="customerPhone"
        name="customerPhone"
        type="tel"
        label="Mobile Number"
        placeholder="10-digit mobile number"
        autoComplete="tel"
        required
      />

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          size="lg"
          fullWidth
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
        >
          {submitting ? "Confirming ride…" : "Confirm Ride"}
        </Button>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <p className="mb-3 text-sm text-brand-muted">
          Prefer to book by call or chat?
        </p>
        <ContactActions fullWidth whatsappPrefill={whatsappPrefill} />
      </div>
    </form>
  );
}
