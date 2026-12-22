import { z } from "zod";
const tripTypeSchema = z.enum([
  "ONE_WAY",
  "ROUND_TRIP",
  "LOCAL",
  "AIRPORT",
  "one-way",
  "round-trip",
  "local",
  "airport",
  "One Way",
  "Round Trip",
  "Local",
  "Airport",
]);

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Use YYYY-MM-DD.");

const timeStringSchema = z
  .string()
  .trim()
  .regex(/^\d{2}:\d{2}$/, "Invalid time format. Use HH:mm.");

const indianPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .refine(
    (value) => /^(\+91)?[6-9]\d{9}$/.test(value),
    "Enter a valid 10-digit Indian mobile number.",
  );

/**
 * Client may send trip details and vehicleId only.
 * Never accept pricePerKm, baseFare, tolls, or totalAmount from the browser.
 */
export const createBookingSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Customer name is required.")
      .max(100, "Customer name is too long."),
    customerEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(160),
    customerPhone: indianPhoneSchema,
    pickupLocation: z
      .string()
      .trim()
      .min(2, "Pickup location is required.")
      .max(200),
    destination: z
      .string()
      .trim()
      .min(2, "Destination is required.")
      .max(200),
    pickupDate: dateStringSchema,
    pickupTime: timeStringSchema,
    returnDate: dateStringSchema.optional().nullable(),
    returnTime: timeStringSchema.optional().nullable(),
    tripType: tripTypeSchema,
    passengers: z.coerce
      .number()
      .int()
      .min(1, "At least 1 passenger is required.")
      .max(40, "Passenger count is too high."),
    vehicleId: z.string().trim().min(1, "Vehicle selection is required."),
    // Optional hint only — ignored when a seeded route matches.
    distanceKm: z.coerce.number().positive().max(3000).optional(),
  })
  .superRefine((data, ctx) => {
    const normalized = normalizeTripType(data.tripType);

    if (normalized === "ROUND_TRIP") {
      if (!data.returnDate) {
        ctx.addIssue({
          code: "custom",
          path: ["returnDate"],
          message: "Return date is required for round trips.",
        });
      }
      if (!data.returnTime) {
        ctx.addIssue({
          code: "custom",
          path: ["returnTime"],
          message: "Return time is required for round trips.",
        });
      }
      if (data.returnDate && data.returnDate < data.pickupDate) {
        ctx.addIssue({
          code: "custom",
          path: ["returnDate"],
          message: "Return date cannot be before pickup date.",
        });
      }
    }
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export function normalizeTripType(
  value: z.infer<typeof tripTypeSchema>,
): "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT" {
  switch (value) {
    case "ONE_WAY":
    case "one-way":
    case "One Way":
      return "ONE_WAY";
    case "ROUND_TRIP":
    case "round-trip":
    case "Round Trip":
      return "ROUND_TRIP";
    case "LOCAL":
    case "local":
    case "Local":
      return "LOCAL";
    case "AIRPORT":
    case "airport":
    case "Airport":
      return "AIRPORT";
    default:
      return "ONE_WAY";
  }
}

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .nullable()
    .transform((value) => {
      if (!value) return null;
      return value;
    })
    .refine(
      (value) => value === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Enter a valid email address.",
    ),
  phone: indianPhoneSchema,
  message: z.string().trim().min(5).max(2000),
});

export const createPaymentOrderSchema = z.object({
  bookingId: z.string().trim().min(1, "Booking id is required."),
});

export const verifyPaymentSchema = z.object({
  bookingId: z.string().trim().min(1, "Booking id is required."),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

export const retryPaymentSchema = z.object({
  bookingId: z.string().trim().min(1).optional(),
  bookingNumber: z.string().trim().min(1).optional(),
}).refine((data) => Boolean(data.bookingId || data.bookingNumber), {
  message: "Booking id or booking number is required.",
});

// ---------------------------------------------------------------------------
// Admin authentication
// ---------------------------------------------------------------------------

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(160, "Email address is too long.")
    .email("Enter a valid email address.")
    .transform((value) => value.toLowerCase()),
  // No complexity rules at login: only reject empty/oversized input.
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password is too long."),
  remember: z
    .union([z.literal("on"), z.literal("true"), z.literal("1")])
    .optional()
    .transform((value) => Boolean(value)),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

/** Applied whenever an admin password is created or changed (bcrypt caps at 72 bytes). */
export const adminPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(72, "Password must be at most 72 characters.")
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
    message: "Password must include at least one letter and one number.",
  });


// ---------------------------------------------------------------------------
// Admin vehicles
// ---------------------------------------------------------------------------

const vehicleCategorySchema = z.enum([
  "HATCHBACK",
  "SEDAN",
  "SUV",
  "MPV",
  "TEMPO_TRAVELLER",
  "BUS",
]);

const fuelTypeSchema = z.enum(["PETROL", "DIESEL", "CNG"]);

const moneySchema = z.coerce
  .number()
  .finite("Enter a valid amount.")
  .positive("Must be greater than 0.")
  .max(1_000_000, "Amount is too large.");

function parseFeatures(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof value !== "string") return [];
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const vehicleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name is too long."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(120, "Slug is too long.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens only.",
    ),
  category: vehicleCategorySchema,
  seats: z.coerce
    .number()
    .int("Seats must be a whole number.")
    .min(1, "At least 1 seat is required.")
    .max(60, "Seat count is too high."),
  luggage: z
    .string()
    .trim()
    .min(1, "Luggage capacity is required.")
    .max(120, "Luggage text is too long."),
  fuel: fuelTypeSchema,
  pricePerKm: moneySchema,
  minFare: moneySchema,
  imageLabel: z
    .string()
    .trim()
    .min(1, "Image label is required.")
    .max(60, "Image label is too long."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(1000, "Description is too long."),
  features: z.preprocess(
    parseFeatures,
    z
      .array(z.string().trim().min(1).max(80))
      .max(20, "Add at most 20 features."),
  ),
  ac: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
    .optional()
    .transform((value) => Boolean(value)),
  popular: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
    .optional()
    .transform((value) => Boolean(value)),
  recommended: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
    .optional()
    .transform((value) => Boolean(value)),
  isActive: z
    .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
    .optional()
    .transform((value) => Boolean(value)),
});

export type VehicleFormInput = z.infer<typeof vehicleFormSchema>;

// ---------------------------------------------------------------------------
// Admin operations & CMS
// ---------------------------------------------------------------------------

const adminSlugSchema = z
  .string()
  .trim()
  .min(2, "Slug is required.")
  .max(120, "Slug is too long.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens only.",
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .max(160)
  .optional()
  .transform((value) => (value ? value : null))
  .refine(
    (value) => value === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    "Enter a valid email address.",
  );

const sortOrderSchema = z.coerce
  .number()
  .int()
  .min(0, "Sort order cannot be negative.")
  .max(10_000, "Sort order is too large.");

const adminCheckboxSchema = z
  .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
  .optional()
  .transform((value) => Boolean(value));

const decimalKmSchema = z.coerce
  .number()
  .finite("Enter a valid distance.")
  .nonnegative("Distance cannot be negative.")
  .max(10_000, "Distance is too large.");

export const locationFormSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null)),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  type: z.enum([
    "CITY",
    "AREA",
    "LANDMARK",
    "AIRPORT",
    "TOURIST",
    "PILGRIMAGE",
    "HILL_STATION",
    "OTHER",
  ]),
  isPopular: adminCheckboxSchema,
  isActive: adminCheckboxSchema,
  sortOrder: sortOrderSchema,
});

export const routeFormSchema = z.object({
  slug: adminSlugSchema,
  fromCity: z.string().trim().min(2).max(80),
  toCity: z.string().trim().min(2).max(80),
  distanceKm: decimalKmSchema.refine((v) => v > 0, "Distance must be greater than 0."),
  durationText: z.string().trim().min(2).max(80),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v ? v : null)),
  estimatedToll: z.coerce.number().finite().nonnegative().max(100_000),
  isPopular: adminCheckboxSchema,
  isActive: adminCheckboxSchema,
  sortOrder: sortOrderSchema,
});

export const driverFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: indianPhoneSchema,
  email: optionalEmailSchema,
  licenseNumber: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v ? v : null)),
  status: z.enum(["AVAILABLE", "ON_TRIP", "OFF_DUTY"]),
  notes: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((v) => (v ? v : null)),
  isActive: adminCheckboxSchema,
});

export const fleetCategoryFormSchema = z.object({
  label: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500),
  sortOrder: sortOrderSchema,
  isActive: adminCheckboxSchema,
});

export const faqFormSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(60),
  sortOrder: sortOrderSchema,
  isActive: adminCheckboxSchema,
});

export const testimonialFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(10).max(2000),
  sortOrder: sortOrderSchema,
  isActive: adminCheckboxSchema,
});

export const galleryFormSchema = z.object({
  label: z.string().trim().min(2).max(120),
  aspect: z.enum(["SQUARE", "WIDE", "TALL"]),
  sortOrder: sortOrderSchema,
  isActive: adminCheckboxSchema,
});

export const SERVICE_CONTENT_SLUGS = [
  "local",
  "outstation",
  "airport",
  "corporate",
  "wedding",
  "group",
] as const;

export const serviceContentFormSchema = z.object({
  slug: z.enum(SERVICE_CONTENT_SLUGS),
  title: z.string().trim().min(2).max(120),
  shortTitle: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(500),
  heroTitle: z.string().trim().min(2).max(160),
  heroDescription: z.string().trim().min(10).max(1000),
  highlights: z.preprocess(
    parseFeatures,
    z.array(z.string().trim().min(1).max(200)).max(20),
  ),
  idealFor: z.preprocess(
    parseFeatures,
    z.array(z.string().trim().min(1).max(200)).max(20),
  ),
  inclusions: z.preprocess(
    parseFeatures,
    z.array(z.string().trim().min(1).max(200)).max(20),
  ),
  sortOrder: sortOrderSchema,
  isActive: adminCheckboxSchema,
});

export const siteSettingsFormSchema = z.object({
  businessPhone: z.string().trim().min(8).max(20),
  whatsappNumber: z.string().trim().min(8).max(20),
  businessEmail: z.string().trim().email().max(160),
  businessAddress: z.string().trim().min(5).max(300),
  siteName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(160),
  hours: z.string().trim().min(2).max(200),
});

/** Admin-only extras for desk bookings (never accepted from the public site). */
export const adminManualBookingExtrasSchema = z.object({
  bookingStatus: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "CANCELLED",
    "COMPLETED",
  ]),
  paymentStatus: z.enum(["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"]),
  totalAmount: z.coerce
    .number({ error: "Enter a valid amount." })
    .positive("Fare must be greater than 0.")
    .max(1_000_000, "Fare is too high.")
    .optional(),
  distanceKm: z.coerce
    .number({ error: "Enter a valid distance." })
    .positive("Distance must be greater than 0.")
    .max(3000, "Distance is too high.")
    .optional(),
});

export const bookingStatusUpdateSchema = z.object({
  bookingStatus: z.enum([
    "PENDING_PAYMENT",
    "CONFIRMED",
    "CANCELLED",
    "COMPLETED",
  ]),
  paymentStatus: z.enum(["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"]),
});

export const inquiryStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "CLOSED"]),
});

export const paymentStatusUpdateSchema = z.object({
  status: z.enum(["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"]),
});

export const adminBookingDetailsSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Customer name is required.")
      .max(100, "Customer name is too long."),
    customerEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(160),
    customerPhone: indianPhoneSchema,
    pickupLocation: z
      .string()
      .trim()
      .min(2, "Pickup location is required.")
      .max(200),
    destination: z
      .string()
      .trim()
      .min(2, "Destination is required.")
      .max(200),
    pickupDate: dateStringSchema,
    pickupTime: timeStringSchema,
    returnDate: dateStringSchema.optional().nullable(),
    returnTime: timeStringSchema.optional().nullable(),
    tripType: z.enum(["ONE_WAY", "ROUND_TRIP", "LOCAL", "AIRPORT"]),
    passengers: z.coerce
      .number()
      .int()
      .min(1, "At least 1 passenger is required.")
      .max(40, "Passenger count is too high."),
  })
  .superRefine((data, ctx) => {
    if (data.tripType === "ROUND_TRIP") {
      if (!data.returnDate) {
        ctx.addIssue({
          code: "custom",
          path: ["returnDate"],
          message: "Return date is required for round trips.",
        });
      }
      if (!data.returnTime) {
        ctx.addIssue({
          code: "custom",
          path: ["returnTime"],
          message: "Return time is required for round trips.",
        });
      }
    }
  });

export const adminProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required.").max(80),
    currentPassword: z.string().optional(),
    newPassword: z.union([adminPasswordSchema, z.literal("")]).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword) {
      if (!data.currentPassword) {
        ctx.addIssue({
          code: "custom",
          path: ["currentPassword"],
          message: "Enter your current password to set a new one.",
        });
      }
    }
  });
