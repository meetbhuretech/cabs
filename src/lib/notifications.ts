import type { Booking } from "@prisma/client";
import { sendBookingConfirmationEmails } from "@/lib/email";
import { serializeBooking } from "@/lib/booking";

/**
 * Fire-and-forget booking emails.
 * Never throws — payment confirmation must not depend on email delivery.
 */
export async function notifyBookingConfirmed(booking: Booking) {
  try {
    const serialized = serializeBooking(booking);
    await sendBookingConfirmationEmails({
      bookingNumber: serialized.bookingNumber,
      customerName: serialized.customerName,
      customerPhone: serialized.customerPhone,
      customerEmail: serialized.customerEmail,
      pickupLocation: serialized.pickupLocation,
      destination: serialized.destination,
      pickupDate: serialized.pickupDate,
      pickupTime: serialized.pickupTime,
      vehicleName: serialized.vehicleName,
      passengers: serialized.passengers,
      totalAmount: serialized.totalAmount,
      paymentStatus: serialized.paymentStatus,
    });
  } catch (error) {
    console.error("[notifications:booking] Unexpected email failure:", error);
  }
}
