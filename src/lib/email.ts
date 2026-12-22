import { Resend } from "resend";
import { siteConfig } from "@/config/site";

export type BookingEmailDetails = {
  bookingNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  pickupLocation: string;
  destination: string;
  pickupDate: string;
  pickupTime: string;
  vehicleName: string;
  passengers: number;
  totalAmount: number;
  paymentStatus: string;
};

export type ContactEmailDetails = {
  name: string;
  phone: string;
  email?: string | null;
  message: string;
};

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getEmailFrom() {
  const from = process.env.EMAIL_FROM?.trim() || "";
  // A bare address gets the site name so inboxes show "JRajCab", not an email.
  return from && !from.includes("<") ? `${siteConfig.name} <${from}>` : from;
}

function getAdminEmail() {
  return process.env.ADMIN_EMAIL?.trim() || "";
}

function getReplyTo() {
  return process.env.EMAIL_REPLY_TO?.trim() || undefined;
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function emailShell(title: string, bodyHtml: string) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#F8FAFC;font-family:Arial,Helvetica,sans-serif;color:#0F172A;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background:#0B1F3A;padding:22px 24px;">
                <div style="font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.02em;">
                  JRaj<span style="color:#93C5FD;">Cab</span>
                </div>
                <div style="margin-top:6px;font-size:13px;color:#CBD5E1;">${escapeHtml(title)}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px 22px;border-top:1px solid #E2E8F0;background:#F8FAFC;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
                  ${escapeHtml(siteConfig.name)} · ${escapeHtml(siteConfig.address)}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailRow(label: string, value: string) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#64748B;width:40%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;font-size:14px;color:#0B1F3A;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
  </tr>`;
}

function bookingDetailsTable(details: BookingEmailDetails) {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
    ${detailRow("Booking Number", details.bookingNumber)}
    ${detailRow("Customer", details.customerName)}
    ${detailRow("Phone", details.customerPhone)}
    ${detailRow("Email", details.customerEmail)}
    ${detailRow("Pickup", details.pickupLocation)}
    ${detailRow("Destination", details.destination)}
    ${detailRow("Date", details.pickupDate)}
    ${detailRow("Time", details.pickupTime)}
    ${detailRow("Vehicle", details.vehicleName)}
    ${detailRow("Passengers", String(details.passengers))}
    ${detailRow("Estimated fare", formatMoney(details.totalAmount))}
  </table>`;
}

export function buildCustomerBookingConfirmationHtml(details: BookingEmailDetails) {
  return emailShell(
    "Booking Confirmation",
    `
      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0B1F3A;">
        Hi ${escapeHtml(details.customerName)},
      </p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
        Your ride with ${escapeHtml(siteConfig.name)} is confirmed. Our agent will call you shortly to share driver details and finalise the trip. Keep this booking number handy.
      </p>
      ${bookingDetailsTable(details)}
      <p style="margin:18px 0 0;font-size:14px;line-height:1.6;color:#475569;">
        Need help? Call us or reply to this email and our desk will assist you.
      </p>
    `,
  );
}

export function buildAdminNewBookingHtml(details: BookingEmailDetails) {
  return emailShell(
    "New Booking Notification",
    `
      <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
        A new ride has been confirmed on ${escapeHtml(siteConfig.name)}. Our agent should call the customer to finalise the trip.
      </p>
      ${bookingDetailsTable(details)}
    `,
  );
}

export function buildAdminContactInquiryHtml(details: ContactEmailDetails) {
  return emailShell(
    "New Contact Enquiry",
    `
      <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
        A new enquiry was submitted from the website.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
        ${detailRow("Name", details.name)}
        ${detailRow("Phone", details.phone)}
        ${detailRow("Email", details.email || "Not provided")}
        ${detailRow("Message", details.message)}
      </table>
    `,
  );
}

export function buildCustomerContactConfirmationHtml(details: ContactEmailDetails) {
  return emailShell(
    "We received your enquiry",
    `
      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0B1F3A;">
        Hi ${escapeHtml(details.name)},
      </p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
        Thank you for contacting ${escapeHtml(siteConfig.name)}. Our team has received your message and will get back to you shortly.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
        ${detailRow("Your message", details.message)}
      </table>
    `,
  );
}

async function sendEmailSafe(input: {
  to: string;
  subject: string;
  html: string;
  scope: string;
}) {
  try {
    const resend = getResendClient();
    const from = getEmailFrom();

    if (!resend || !from) {
      console.error(`[email:${input.scope}] Email is not configured.`);
      return { success: false as const };
    }

    const result = await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      replyTo: getReplyTo(),
    });

    if (result.error) {
      console.error(`[email:${input.scope}] Provider error:`, result.error);
      return { success: false as const };
    }

    return { success: true as const, id: result.data?.id };
  } catch (error) {
    console.error(`[email:${input.scope}] Failed to send email:`, error);
    return { success: false as const };
  }
}

/**
 * Sends booking emails after a ride is confirmed.
 * Failures are logged only — they must never cancel a confirmed booking.
 */
export async function sendBookingConfirmationEmails(
  details: BookingEmailDetails,
) {
  const adminEmail = getAdminEmail();

  const customerResult = await sendEmailSafe({
    scope: "booking-customer",
    to: details.customerEmail,
    subject: `Booking Confirmed · ${details.bookingNumber}`,
    html: buildCustomerBookingConfirmationHtml(details),
  });

  const adminResult = adminEmail
    ? await sendEmailSafe({
        scope: "booking-admin",
        to: adminEmail,
        subject: `New Booking · ${details.bookingNumber}`,
        html: buildAdminNewBookingHtml(details),
      })
    : { success: false as const };

  if (!adminEmail) {
    console.error("[email:booking-admin] ADMIN_EMAIL is not configured.");
  }

  return {
    customerSent: customerResult.success,
    adminSent: adminResult.success,
  };
}

export async function sendContactInquiryEmails(details: ContactEmailDetails) {
  const adminEmail = getAdminEmail();

  const adminResult = adminEmail
    ? await sendEmailSafe({
        scope: "contact-admin",
        to: adminEmail,
        subject: `New Contact Enquiry · ${details.name}`,
        html: buildAdminContactInquiryHtml(details),
      })
    : { success: false as const };

  if (!adminEmail) {
    console.error("[email:contact-admin] ADMIN_EMAIL is not configured.");
  }

  let customerSent = false;
  if (details.email) {
    const customerResult = await sendEmailSafe({
      scope: "contact-customer",
      to: details.email,
      subject: `We received your enquiry · ${siteConfig.name}`,
      html: buildCustomerContactConfirmationHtml(details),
    });
    customerSent = customerResult.success;
  }

  return {
    adminSent: adminResult.success,
    customerSent,
  };
}
