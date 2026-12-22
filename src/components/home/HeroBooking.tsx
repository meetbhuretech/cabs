"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Calendar,
  Clock,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { LocationAutocomplete } from "@/components/booking/LocationAutocomplete";
import {
  CarRideStrip,
  FlyingCars,
  HeroAtmosphere,
  RouteMotion,
} from "@/components/effects";
import {
  Button,
  Card,
  CardHeader,
  Container,
  Input,
  SectionBackdrop,
  Select,
  Tabs,
} from "@/components/ui";
import { siteConfig } from "@/config/site";
import { passengerOptions, tripTabs } from "@/data/booking";
import { siteImages } from "@/data/media";
import { buildCabsUrl, tripTabToParam } from "@/lib/cabs";
import { useToday } from "@/lib/use-today";
import { buildTelUrl } from "@/lib/whatsapp";
import type { BookingLocation, TripTab } from "@/types";

type Props = {
  locations: BookingLocation[];
};

export function HeroBooking({ locations }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TripTab>("One Way");
  const [pickup, setPickup] = useState("Surat");
  const [destination, setDestination] = useState("Ahmedabad");
  const today = useToday();
  const [date, setDate] = useState("");

  // Default to today and never allow a past date.
  useEffect(() => {
    if (!today) return;
    setDate((current) => (!current || current < today ? today : current));
  }, [today]);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const from = String(form.get("pickup") || "").trim() || "Surat";
    const to = String(form.get("destination") || "").trim() || "Ahmedabad";
    setPickup(from);
    setDestination(to);

    router.push(
      buildCabsUrl({
        from,
        to,
        date: String(form.get("date") || ""),
        time: String(form.get("time") || ""),
        passengers: String(form.get("passengers") || "1"),
        tripType: tripTabToParam(activeTab),
      }),
    );
  }

  return (
    <section className="relative min-h-[min(92vh,920px)]">
      <div className="absolute inset-0 overflow-hidden">
        <SectionBackdrop
          src={siteImages.hero.src}
          alt={siteImages.hero.alt}
          overlay="light"
          priority
          kenBurns
        />
        <HeroAtmosphere />
        <RouteMotion />
        <FlyingCars />
      </div>

      <Container className="relative flex min-h-[min(92vh,920px)] flex-col justify-center py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
          <div className="order-1 text-white">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium tracking-wide text-sky-100/95 backdrop-blur-md sm:text-[13px]">
              <span
                className="live-dot h-2 w-2 rounded-full bg-emerald-400"
                aria-hidden
              />
              Live booking · {siteConfig.city} & beyond
            </div>

            <p className="animate-fade-up font-display mt-6 text-[clamp(2.75rem,8vw,5.5rem)] font-extrabold leading-[0.92] tracking-tight">
              JRaj
              <span className="text-sky-300">Cab</span>
            </p>

            <h1 className="animate-fade-up-delay font-display mt-5 max-w-xl text-[clamp(1.35rem,3.2vw,2.15rem)] font-semibold leading-snug tracking-tight text-white/95">
              {siteConfig.tagline}
            </h1>

            <p className="animate-fade-up-delay-2 mt-4 max-w-md text-[15px] leading-relaxed text-slate-200/90 sm:text-base lg:text-[17px]">
              {siteConfig.description}
            </p>

            <div className="animate-fade-up-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                href={siteConfig.bookingAnchor}
                variant="primary"
                size="lg"
                fullWidth
                className="btn-glow sm:w-auto"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
              >
                Book Your Ride
              </Button>
              <Button
                href={buildTelUrl(siteConfig.phone) || `tel:${siteConfig.phone}`}
                variant="white"
                size="lg"
                fullWidth
                className="animate-soft-pulse border-emerald-300/50 bg-emerald-500/20 sm:w-auto"
                leftIcon={<Phone className="h-4 w-4" aria-hidden />}
              >
                Call Now — Urgent Booking
              </Button>
            </div>
            <a
              href={buildTelUrl(siteConfig.phone) || `tel:${siteConfig.phone}`}
              className="animate-fade-up-delay-2 mt-3 inline-flex items-center gap-2 text-sm font-medium text-sky-200/90 transition-colors hover:text-white"
            >
              <span
                className="live-dot h-2 w-2 rounded-full bg-emerald-400"
                aria-hidden
              />
              {siteConfig.phoneDisplay} · 24/7 urgent desk
            </a>
          </div>

          <div
            id="book"
            className="animate-fade-up-delay relative z-30 order-2 w-full scroll-mt-24"
          >
            <div
              className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-sky-400/20 via-brand-primary/10 to-transparent blur-2xl sm:-inset-6"
              aria-hidden
            />
            <Card
              padding="lg"
              hover
              className="glass-panel card-bold relative overflow-visible border-white/25 ring-1 ring-white/20"
            >
              <div className="mb-1 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-brand-primary">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Instant cab search
              </div>
              <CardHeader
                title="Book Your Ride"
                description="Enter your trip details to find available cabs."
              />

              <Tabs
                items={tripTabs.map((tab) => ({ value: tab, label: tab }))}
                value={activeTab}
                onChange={setActiveTab}
                ariaLabel="Trip type"
                className="mb-5"
              />

              <form onSubmit={handleSearch} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <LocationAutocomplete
                    id="pickup"
                    name="pickup"
                    label="From"
                    placeholder="Pickup location"
                    locations={locations}
                    value={pickup}
                    onChange={setPickup}
                    excludeValue={destination}
                  />
                  <LocationAutocomplete
                    id="destination"
                    name="destination"
                    label="To"
                    placeholder="Drop location"
                    locations={locations}
                    value={destination}
                    onChange={setDestination}
                    excludeValue={pickup}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    label="Pickup Date"
                    min={today || undefined}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    icon={<Calendar className="h-4 w-4" aria-hidden />}
                  />
                  <Input
                    id="time"
                    name="time"
                    type="time"
                    label="Pickup Time"
                    defaultValue="10:00"
                    icon={<Clock className="h-4 w-4" aria-hidden />}
                  />
                </div>

                <Select
                  id="passengers"
                  name="passengers"
                  label="Passengers"
                  defaultValue="2"
                  options={[...passengerOptions]}
                  icon={<Users className="h-4 w-4" aria-hidden />}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="btn-glow"
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
                >
                  Search Available Cabs
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </Container>

      <div className="relative z-10">
        <CarRideStrip />
      </div>
    </section>
  );
}
