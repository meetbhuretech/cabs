import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/api-errors";
import { BookingError } from "@/lib/booking";
import { notifyContactInquiry, runInBackground } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { contactInquirySchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 },
      );
    }

    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      throw new BookingError(
        parsed.error.issues[0]?.message ?? "Invalid contact details.",
        400,
      );
    }

    const data = parsed.data;

    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        message: data.message,
        status: "NEW",
      },
    });

    // Email/WhatsApp failures should not undo the saved inquiry.
    runInBackground(
      notifyContactInquiry({
        name: data.name,
        phone: data.phone,
        email: data.email,
        message: data.message,
      }),
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: inquiry.id,
          message:
            "Thank you. Your enquiry has been received. We will contact you shortly.",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return toErrorResponse("api/contact", error);
  }
}
