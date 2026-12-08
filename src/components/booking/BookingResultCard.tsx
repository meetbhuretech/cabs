import { Button, Container } from "@/components/ui";

type BookingResultCardProps = {
  title: string;
  description: string;
  tone?: "success" | "failed";
  booking?: {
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
  } | null;
  primaryAction?: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
  onPrimaryClick?: () => void;
  primaryLabel?: string;
};

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function BookingResultCard({
  title,
  description,
  tone = "success",
  booking,
  primaryAction,
  secondaryAction,
  onPrimaryClick,
  primaryLabel,
}: BookingResultCardProps) {
  return (
    <section className="bg-brand-bg py-12 sm:py-16">
      <Container size="narrow">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <p
            className={`text-[13px] font-semibold tracking-wide uppercase ${
              tone === "success" ? "text-brand-success" : "text-red-600"
            }`}
          >
            {tone === "success" ? "Booking confirmed" : "Payment unsuccessful"}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-brand-muted">
            {description}
          </p>

          {booking && (
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <Info label="Booking No." value={booking.bookingNumber} />
              <Info label="Vehicle" value={booking.vehicleName} />
              <Info label="Passenger" value={booking.customerName} />
              <Info
                label="Passengers"
                value={String(booking.passengers)}
              />
              <Info label="Pickup" value={booking.pickupLocation} />
              <Info label="Destination" value={booking.destination} />
              <Info
                label="Date & time"
                value={`${booking.pickupDate} · ${booking.pickupTime}`}
              />
              <Info label="Amount" value={formatMoney(booking.totalAmount)} />
              <Info label="Booking status" value={booking.bookingStatus} />
              <Info label="Payment status" value={booking.paymentStatus} />
            </dl>
          )}

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            {onPrimaryClick && primaryLabel ? (
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                className="sm:w-auto"
                onClick={onPrimaryClick}
              >
                {primaryLabel}
              </Button>
            ) : null}
            {primaryAction && (
              <Button
                href={primaryAction.href}
                variant="primary"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                href={secondaryAction.href}
                variant="outline"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                {secondaryAction.label}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-bg/80 px-3.5 py-3">
      <dt className="text-xs font-semibold tracking-wide text-brand-muted uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-brand-navy">{value}</dd>
    </div>
  );
}
