import type { Booking } from "@prisma/client";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  sendBookingConfirmationEmails,
  sendContactInquiryEmails,
  type ContactEmailDetails,
} from "@/lib/email";
import {
  sendBookingWhatsAppAlert,
  sendEnquiryWhatsAppAlert,
} from "@/lib/whatsapp-notify";
import { serializeBooking } from "@/lib/booking";

/**
 * Runs `task` after the response is sent without blocking it.
 *
 * On Cloudflare Workers an un-awaited promise can be cancelled as soon as the
 * response finishes, so emails must be handed to `waitUntil`. Outside Workers
 * (local Node) a plain detached promise is fine.
 */
export function runInBackground(task: Promise<unknown>): void {
  const safe = task.catch((error) => {
    console.error("[background-task]", error);
  });
  try {
    getCloudflareContext().ctx.waitUntil(safe);
  } catch {
    // No Worker request context (local Node, build): the promise still runs.
  }
}

/**
 * Fire-and-forget booking emails.
 * Never throws — booking confirmation must not depend on email delivery.
 */
export async function notifyBookingConfirmed(booking: Booking) {
  try {
    const serialized = serializeBooking(booking);
    const details = {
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
    };
    // Independent channels: one failing must not stop the other.
    await Promise.allSettled([
      sendBookingConfirmationEmails(details),
      sendBookingWhatsAppAlert(details),
    ]);
  } catch (error) {
    console.error("[notifications:booking] Unexpected failure:", error);
  }
}

/** Emails + WhatsApp alert for a saved contact enquiry. Never throws. */
export async function notifyContactInquiry(details: ContactEmailDetails) {
  try {
    await Promise.allSettled([
      sendContactInquiryEmails(details),
      sendEnquiryWhatsAppAlert(details),
    ]);
  } catch (error) {
    console.error("[notifications:enquiry] Unexpected failure:", error);
  }
}
