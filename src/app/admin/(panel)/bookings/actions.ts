"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formValuesFromFormData, type AdminFormState } from "@/lib/admin-form-state";
import {
  adminPrismaErrorMessage,
  logAdminPrismaError,
} from "@/lib/admin-prisma-error";
import { requirePermission } from "@/lib/auth";
import { BookingError, createBooking } from "@/lib/booking";
import { notifyBookingConfirmed, runInBackground } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import {
  adminBookingDetailsSchema,
  adminManualBookingExtrasSchema,
  bookingStatusUpdateSchema,
} from "@/lib/validation";

export type AdminBookingFormState = AdminFormState;

function revalidateBooking(bookingId: string) {
  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings/new");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/customers");
}

export async function updateBookingStatusAction(
  bookingId: string,
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requirePermission("bookings:manage");

  const parsed = bookingStatusUpdateSchema.safeParse({
    bookingStatus: formData.get("bookingStatus"),
    paymentStatus: formData.get("paymentStatus"),
  });
  if (!parsed.success) {
    return { error: "Invalid status values." };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true },
  });
  if (!booking) return { error: "Booking not found." };

  try {
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        bookingStatus: parsed.data.bookingStatus,
        paymentStatus: parsed.data.paymentStatus,
      },
    });
    await prisma.payment.updateMany({
      where: { bookingId },
      data: { status: parsed.data.paymentStatus },
    });
  } catch (error) {
    logAdminPrismaError("admin-bookings status", error);
    return { error: adminPrismaErrorMessage(error, "Could not update status.") };
  }

  revalidateBooking(bookingId);
  return { error: undefined, values: { saved: "1" } };
}

export async function updateAdminBookingDetailsAction(
  bookingId: string,
  _previous: AdminBookingFormState,
  formData: FormData,
): Promise<AdminBookingFormState> {
  await requirePermission("bookings:manage");
  const values = formValuesFromFormData(formData);
  const returnDate = String(formData.get("returnDate") ?? "").trim();
  const returnTime = String(formData.get("returnTime") ?? "").trim();
  const parsed = adminBookingDetailsSchema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    customerPhone: formData.get("customerPhone"),
    pickupLocation: formData.get("pickupLocation"),
    destination: formData.get("destination"),
    pickupDate: formData.get("pickupDate"),
    pickupTime: formData.get("pickupTime"),
    returnDate: returnDate || undefined,
    returnTime: returnTime || undefined,
    tripType: formData.get("tripType"),
    passengers: formData.get("passengers"),
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<AdminBookingFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, vehicleId: true },
  });
  if (!booking) return { error: "Booking not found.", values };

  const vehicle = await prisma.vehicle.findUnique({
    where: { id: booking.vehicleId },
    select: { seats: true },
  });
  if (vehicle && parsed.data.passengers > vehicle.seats) {
    return {
      error: `This vehicle supports up to ${vehicle.seats} passengers.`,
      fieldErrors: { passengers: `Maximum ${vehicle.seats} passengers.` },
      values,
    };
  }

  try {
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail.toLowerCase(),
        customerPhone: parsed.data.customerPhone,
        pickupLocation: parsed.data.pickupLocation.trim(),
        destination: parsed.data.destination.trim(),
        pickupDate: new Date(`${parsed.data.pickupDate}T00:00:00.000Z`),
        pickupTime: parsed.data.pickupTime,
        returnDate: parsed.data.returnDate
          ? new Date(`${parsed.data.returnDate}T00:00:00.000Z`)
          : null,
        returnTime: parsed.data.returnTime ?? null,
        tripType: parsed.data.tripType,
        passengers: parsed.data.passengers,
      },
    });
  } catch (error) {
    logAdminPrismaError("admin-bookings details", error);
    return {
      error: adminPrismaErrorMessage(error, "Could not save booking."),
      values,
    };
  }

  revalidateBooking(bookingId);
  redirect(`/admin/bookings/${bookingId}?saved=1`);
}

export async function createAdminBookingAction(
  _previous: AdminBookingFormState,
  formData: FormData,
): Promise<AdminBookingFormState> {
  await requirePermission("bookings:manage");
  const values = formValuesFromFormData(formData);
  const returnDate = String(formData.get("returnDate") ?? "").trim();
  const returnTime = String(formData.get("returnTime") ?? "").trim();
  const totalAmount = String(formData.get("totalAmount") ?? "").trim();
  const distanceKm = String(formData.get("distanceKm") ?? "").trim();

  const extras = adminManualBookingExtrasSchema.safeParse({
    bookingStatus: formData.get("bookingStatus"),
    paymentStatus: formData.get("paymentStatus"),
    totalAmount: totalAmount || undefined,
    distanceKm: distanceKm || undefined,
  });
  if (!extras.success) {
    const fieldErrors: NonNullable<AdminBookingFormState["fieldErrors"]> = {};
    for (const issue of extras.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values, error: "Please fix the highlighted fields." };
  }

  let bookingId: string;
  try {
    const { booking, created } = await createBooking(
      {
        customerName: formData.get("customerName"),
        customerEmail: formData.get("customerEmail"),
        customerPhone: formData.get("customerPhone"),
        pickupLocation: formData.get("pickupLocation"),
        destination: formData.get("destination"),
        pickupDate: formData.get("pickupDate"),
        pickupTime: formData.get("pickupTime"),
        returnDate: returnDate || undefined,
        returnTime: returnTime || undefined,
        tripType: formData.get("tripType"),
        passengers: formData.get("passengers"),
        vehicleId: formData.get("vehicleId"),
        distanceKm: extras.data.distanceKm,
      },
      {
        manual: {
          bookingStatus: extras.data.bookingStatus,
          paymentStatus: extras.data.paymentStatus,
          totalAmount: extras.data.totalAmount,
        },
      },
    );
    // Only confirmed desk bookings should email the customer.
    if (created && booking.bookingStatus === "CONFIRMED") {
      runInBackground(notifyBookingConfirmed(booking));
    }
    bookingId = booking.id;
  } catch (error) {
    if (error instanceof BookingError) {
      return { error: error.publicMessage, values };
    }
    throw error;
  }

  revalidatePath("/admin/bookings");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/payments");
  redirect(`/admin/bookings/${bookingId}`);
}

export async function deleteBookingAction(bookingId: string) {
  await requirePermission("bookings:manage");
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true },
  });
  if (!booking) return { ok: false as const, error: "Booking not found." };

  try {
    await prisma.booking.delete({ where: { id: bookingId } });
  } catch (error) {
    logAdminPrismaError("admin-bookings delete", error);
    return { ok: false as const, error: adminPrismaErrorMessage(error, "Could not delete booking.") };
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/payments");
  redirect("/admin/bookings");
}
