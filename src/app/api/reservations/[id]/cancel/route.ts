import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { reason } = body;

    if (!reason) {
      return NextResponse.json({ error: "Cancellation reason is required" }, { status: 400 });
    }

    const supabase = createServerClient();

    const { data: reservation, error: fetchError } = await supabase
      .from("reservations")
      .select("*, invoice:invoices(*, payments:payments(*))")
      .eq("id", params.id)
      .single();

    if (fetchError || !reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    if (user.role === "guest" && reservation.guest_id !== user.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (reservation.status === "Checked In") {
      return NextResponse.json({ error: "Cannot cancel a checked-in reservation. Please check out instead." }, { status: 400 });
    }

    if (reservation.status === "Cancelled") {
      return NextResponse.json({ error: "Reservation is already cancelled" }, { status: 400 });
    }

    const { data: config } = await supabase
      .from("hotel_config")
      .select("cancellation_hours")
      .limit(1)
      .single();

    const cancellationHours = config?.cancellation_hours || 24;
    const checkInDate = new Date(reservation.check_in_date);
    const now = new Date();
    const hoursUntilCheckIn = (checkInDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    await supabase
      .from("reservations")
      .update({
        status: "Cancelled",
        cancellation_reason: reason,
        cancelled_at: now.toISOString(),
        cancelled_by: user.sub,
      })
      .eq("id", params.id);

    const invoice = reservation.invoice?.[0];
    if (invoice) {
      if (hoursUntilCheckIn < cancellationHours) {
        const oneNightPenalty = invoice.room_charges / reservation.total_nights;
        await supabase.from("invoice_line_items").insert({
          invoice_id: invoice.id,
          item_type: "Penalty",
          description: "Late cancellation penalty (1 night)",
          quantity: 1,
          unit_price: oneNightPenalty,
        });
      }

    }

    return NextResponse.json({
      data: { message: "Reservation cancelled successfully" },
      status: 200,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
