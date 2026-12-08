import type { PolicyDocument } from "@/types";

export const privacyPolicy: PolicyDocument = {
  title: "Privacy Policy",
  lastUpdated: "7 October 2026",
  intro:
    "This Privacy Policy explains how JRajCab collects, uses and protects personal information shared when you enquire about or book cab services.",
  sections: [
    {
      heading: "Information we collect",
      paragraphs: [
        "We may collect your name, phone number, email address, pickup and drop locations, travel dates, passenger count and any notes you share for booking coordination.",
        "If you contact us by phone or form, call records or message contents may be used only to respond to your enquiry and arrange the trip.",
      ],
    },
    {
      heading: "How we use your information",
      paragraphs: [
        "Your details are used to confirm bookings, assign suitable vehicles, communicate trip updates and improve our service quality.",
        "We do not sell personal information to third parties for marketing.",
      ],
    },
    {
      heading: "Sharing of information",
      paragraphs: [
        "Trip-related details may be shared with assigned drivers and internal support staff solely to complete your journey.",
        "We may disclose information if required by law or to protect the safety of passengers, drivers or the public.",
      ],
    },
    {
      heading: "Data retention and security",
      paragraphs: [
        "We retain booking information only as long as needed for operational, accounting or legal purposes.",
        "Reasonable safeguards are used to protect information against unauthorised access, though no method of transmission is completely risk-free.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        "You may request updates or clarification about your stored contact details by emailing or calling JRajCab.",
        "If you prefer not to receive promotional communication in future, tell our support desk and we will respect that preference.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: [
        "For privacy-related questions, contact bookings@jrajcab.com or call +91 98765 43210.",
      ],
    },
  ],
};

export const termsOfService: PolicyDocument = {
  title: "Terms of Service",
  lastUpdated: "7 October 2026",
  intro:
    "These Terms of Service govern the use of JRajCab website content and cab booking services offered from Surat and surrounding routes.",
  sections: [
    {
      heading: "Service description",
      paragraphs: [
        "JRajCab provides local, airport, outstation, corporate, wedding and group cab arrangements subject to vehicle availability.",
        "Online search and payment features may be introduced in phases. Until then, bookings may be confirmed through phone or assisted enquiry.",
      ],
    },
    {
      heading: "Booking confirmation",
      paragraphs: [
        "A booking is confirmed only after availability is verified and confirmation is shared by our team.",
        "Passengers must provide accurate pickup details, contact numbers and travel timings. Delays caused by incorrect information are the passenger’s responsibility.",
      ],
    },
    {
      heading: "Passenger conduct",
      paragraphs: [
        "Passengers agree to travel respectfully, follow applicable traffic and safety guidance, and avoid damage to the vehicle.",
        "Illegal items, unsafe behaviour or harassment of drivers will result in trip termination without obligation to continue the journey.",
      ],
    },
    {
      heading: "Fares and extras",
      paragraphs: [
        "Quoted fares relate to the discussed route, vehicle category and trip type. Tolls, parking, permits and extended waiting may apply as explained at confirmation.",
        "Any change in route or additional stops should be communicated promptly and may revise the fare.",
      ],
    },
    {
      heading: "Limitation of liability",
      paragraphs: [
        "While we take care to provide reliable service, JRajCab is not liable for delays caused by traffic, weather, road closures, accidents outside our control or force majeure events.",
        "Personal belongings remain the passenger’s responsibility during the trip.",
      ],
    },
    {
      heading: "Changes to terms",
      paragraphs: [
        "We may update these terms periodically. The latest version will be published on this page with an updated date.",
      ],
    },
  ],
};

export const refundPolicy: PolicyDocument = {
  title: "Refund Policy",
  lastUpdated: "7 October 2026",
  intro:
    "This Refund Policy outlines how cancellations, no-shows and fare adjustments are handled for JRajCab bookings.",
  sections: [
    {
      heading: "General principle",
      paragraphs: [
        "We aim to treat cancellations fairly while protecting reserved vehicles and driver schedules.",
        "Exact refund eligibility depends on trip type, notice period and whether the cab has already been dispatched.",
      ],
    },
    {
      heading: "Customer-initiated cancellation",
      paragraphs: [
        "If you cancel well before the scheduled pickup, our team will advise whether a full or partial refund applies based on the notice provided.",
        "Late cancellations — especially for early-morning airport trips or outstation departures — may attract a cancellation charge because a vehicle and driver were already assigned.",
      ],
    },
    {
      heading: "No-show",
      paragraphs: [
        "If the passenger is unreachable at the pickup point within a reasonable waiting window, the trip may be marked as a no-show.",
        "No-show cases are generally non-refundable once the vehicle has reported on time.",
      ],
    },
    {
      heading: "Operator-initiated changes",
      paragraphs: [
        "If JRajCab cannot fulfil a confirmed booking for operational reasons, we will offer an alternate vehicle where possible or a suitable refund for any advance already collected.",
      ],
    },
    {
      heading: "Refund timelines",
      paragraphs: [
        "Approved refunds are processed through the original payment method or another mutually agreed channel.",
        "Bank or wallet timelines may vary; our desk will share the expected processing window when a refund is approved.",
      ],
    },
    {
      heading: "How to request a refund",
      paragraphs: [
        "Contact bookings@jrajcab.com or call +91 98765 43210 with your booking reference, travel date and reason for the request.",
        "We will review the case and confirm the outcome clearly.",
      ],
    },
  ],
};
