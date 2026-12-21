"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookingResultCard } from "@/components/booking/BookingResultCard";
import { Container, LoadingState } from "@/components/ui";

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
  const searchParams = useSearchParams();
  const bookingNumber = searchParams.get("bookingNumber") || "";
  const reason = searchParams.get("reason") || "";

  const [state, setState] = useState<LoadState>({ status: "loading" });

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
    <BookingResultCard
      tone="failed"
      title="Booking not completed"
      description={
        loadError ||
        reason ||
        "We could not complete this booking. Please try again or contact our desk — our agent will call you once a ride is confirmed."
      }
      booking={booking}
      primaryAction={{ href: "/#book", label: "Search Cabs Again" }}
      secondaryAction={{ href: "/contact", label: "Contact Support" }}
    />
  );
}
