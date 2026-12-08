"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ContactActions } from "@/components/communication/ContactActions";
import { Button, Input } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { tripParamToLabel } from "@/lib/cabs";
import { openRazorpayCheckout } from "@/lib/razorpay-client";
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
type CreateOrderResponse = {
  success: true;
  data: {
    bookingId: string;
    bookingNumber: string;
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    prefill: { name: string; email: string; contact: string };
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

      const bookingId = bookingJson.data.booking.id;
      const bookingNumber = bookingJson.data.booking.bookingNumber;

      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });

      const orderJson = (await orderRes.json()) as CreateOrderResponse | ApiError;
      if (!orderRes.ok || !orderJson.success) {
        throw new Error(
          !orderJson.success
            ? orderJson.error || "Unable to start payment."
            : "Unable to start payment.",
        );
      }

      const order = orderJson.data;

      await openRazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: siteConfig.name,
        description: `${cab.name} · ${search.from} → ${search.to}`,
        order_id: order.orderId,
        prefill: order.prefill,
        notes: {
          bookingId,
          bookingNumber,
        },
        theme: { color: "#0B5ED7" },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            router.push(
              `/booking/failed?bookingNumber=${encodeURIComponent(bookingNumber)}&reason=dismissed`,
            );
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyJson = (await verifyRes.json()) as
              | { success: true }
              | ApiError;

            if (!verifyRes.ok || !verifyJson.success) {
              throw new Error(
                !verifyJson.success
                  ? verifyJson.error || "Payment verification failed."
                  : "Payment verification failed.",
              );
            }

            router.push(
              `/booking/success?bookingNumber=${encodeURIComponent(bookingNumber)}`,
            );
          } catch (verifyError) {
            const message =
              verifyError instanceof Error
                ? verifyError.message
                : "Payment verification failed.";
            router.push(
              `/booking/failed?bookingNumber=${encodeURIComponent(bookingNumber)}&reason=${encodeURIComponent(message)}`,
            );
          }
        },
      });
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
        <p className="mt-1 text-xs text-brand-muted">
          Fare is calculated securely on the server after you continue to payment.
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
          {submitting ? "Processing…" : "Pay & Confirm"}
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
