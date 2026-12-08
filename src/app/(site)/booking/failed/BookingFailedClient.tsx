"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookingResultCard } from "@/components/booking/BookingResultCard";
import { Container, LoadingState } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { openRazorpayCheckout } from "@/lib/razorpay-client";

type BookingPayload = {
  id: string;
  bookingNumber: string;
  customerName: string;
  vehicleName: string;
  pickupLocation: string;
  destination: string;
  pickupDate: string;
  pickupTime: string;
  passengers: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; booking: BookingPayload | null };

export function BookingFailedClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingNumber = searchParams.get("bookingNumber") || "";
  const reason = searchParams.get("reason") || "";

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!bookingNumber) {
        if (!cancelled) setState({ status: "ready", booking: null });
        return;
      }

      try {
        const res = await fetch(
          `/api/bookings/${encodeURIComponent(bookingNumber)}`,
        );
        const json = (await res.json()) as {
          success: boolean;
          data?: { booking: BookingPayload };
          error?: string;
        };

        if (!res.ok || !json.success || !json.data?.booking) {
          throw new Error(json.error || "Unable to load booking.");
        }

        if (!cancelled) {
          setState({ status: "ready", booking: json.data.booking });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              err instanceof Error ? err.message : "Unable to load booking.",
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [bookingNumber]);

  async function handleRetry() {
    if (state.status !== "ready" || !state.booking) return;
    const booking = state.booking;
    setRetrying(true);
    setError("");

    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id }),
      });

      const orderJson = (await orderRes.json()) as {
        success: boolean;
        error?: string;
        data?: {
          bookingId: string;
          bookingNumber: string;
          orderId: string;
          amount: number;
          currency: string;
          keyId: string;
          prefill: { name: string; email: string; contact: string };
        };
      };

      if (!orderRes.ok || !orderJson.success || !orderJson.data) {
        throw new Error(orderJson.error || "Unable to restart payment.");
      }

      const order = orderJson.data;

      await openRazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: siteConfig.name,
        description: `Retry payment · ${order.bookingNumber}`,
        order_id: order.orderId,
        prefill: order.prefill,
        notes: {
          bookingId: order.bookingId,
          bookingNumber: order.bookingNumber,
        },
        theme: { color: "#0B5ED7" },
        modal: {
          ondismiss: () => setRetrying(false),
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingId: order.bookingId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyJson = (await verifyRes.json()) as {
              success: boolean;
              error?: string;
            };

            if (!verifyRes.ok || !verifyJson.success) {
              throw new Error(verifyJson.error || "Verification failed.");
            }

            router.push(
              `/booking/success?bookingNumber=${encodeURIComponent(order.bookingNumber)}`,
            );
          } catch (verifyError) {
            setRetrying(false);
            setError(
              verifyError instanceof Error
                ? verifyError.message
                : "Verification failed.",
            );
          }
        },
      });
    } catch (err) {
      setRetrying(false);
      setError(err instanceof Error ? err.message : "Retry failed.");
    }
  }

  if (state.status === "loading") {
    return (
      <div className="bg-brand-bg py-16">
        <Container>
          <LoadingState label="Loading booking details…" />
        </Container>
      </div>
    );
  }

  const booking = state.status === "ready" ? state.booking : null;
  const loadError = state.status === "error" ? state.message : "";

  return (
    <>
      <BookingResultCard
        tone="failed"
        title="Payment not completed"
        description={
          loadError ||
          (reason === "dismissed"
            ? "Checkout was closed before payment finished. You can retry securely without creating a new booking."
            : reason ||
              "We could not confirm your payment. You can retry now — the fare is recalculated and validated on the server.")
        }
        booking={booking}
        onPrimaryClick={booking ? handleRetry : undefined}
        primaryLabel={
          booking
            ? retrying
              ? "Opening checkout…"
              : "Retry Payment"
            : undefined
        }
        primaryAction={
          booking
            ? undefined
            : { href: "/#book", label: "Search Cabs Again" }
        }
        secondaryAction={{ href: "/contact", label: "Contact Support" }}
      />
      {error && (
        <Container size="narrow" className="-mt-8 pb-10">
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </p>
        </Container>
      )}
    </>
  );
}
