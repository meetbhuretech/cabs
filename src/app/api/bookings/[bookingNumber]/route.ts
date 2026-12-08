import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/api-errors";
import { BookingError, serializeBooking } from "@/lib/booking";
import { prisma } from "@/lib/prisma";

type RouteProps = {
  params: Promise<{ bookingNumber: string }>;
};

export async function GET(_request: Request, { params }: RouteProps) {
  try {
    const { bookingNumber } = await params;
    const booking = await prisma.booking.findUnique({
      where: { bookingNumber },
    });

    if (!booking) {
      throw new BookingError("Booking not found.", 404);
    }

    return NextResponse.json({
      success: true,
      data: {
        booking: serializeBooking(booking),
      },
    });
  } catch (error) {
    return toErrorResponse("api/bookings/[bookingNumber]", error);
  }
}
