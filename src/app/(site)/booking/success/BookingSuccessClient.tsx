"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookingResultCard } from "@/components/booking/BookingResultCard";
import { Container, LoadingState } from "@/components/ui";

type BookingPayload = {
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
  | { status: "ready"; booking: BookingPayload };

export function BookingSuccessClient() {
  const searchParams = useSearchParams();
  const bookingNumber = searchParams.get("bookingNumber") || "";
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!bookingNumber) {
        if (!cancelled) {
          setState({
            status: "error",
            message: "Missing booking reference.",
          });
        }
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

  if (state.status === "loading") {
    return (
      <div className="bg-brand-bg py-16">
        <Container>
          <LoadingState label="Loading booking details…" />
        </Container>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <BookingResultCard
        tone="failed"
        title="Booking details unavailable"
        description={
          state.message ||
          "We could not find this booking. Please contact support with your payment reference."
        }
        secondaryAction={{ href: "/contact", label: "Contact Support" }}
        primaryAction={{ href: "/", label: "Back to Home" }}
      />
    );
  }

  const booking = state.booking;
  const confirmed =
    booking.bookingStatus === "CONFIRMED" && booking.paymentStatus === "PAID";

  return (
    <BookingResultCard
      tone={confirmed ? "success" : "failed"}
      title={
        confirmed
          ? "Payment verified successfully"
          : "Booking is not confirmed yet"
      }
      description={
        confirmed
          ? "Your cab booking is confirmed. Keep this booking number handy for pickup coordination."
          : "Payment may still be processing. If money was deducted, it will be confirmed shortly or you can contact support."
      }
      booking={booking}
      primaryAction={{ href: "/", label: "Back to Home" }}
      secondaryAction={{ href: "/contact", label: "Contact Support" }}
    />
  );
}
