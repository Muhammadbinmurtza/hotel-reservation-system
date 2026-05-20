import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyJWT(req);
    if (!user || !["receptionist", "admin"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const supabase = createServerClient();

    const { data: reservation, error: fetchError } = await supabase
      .from("reservations")
      .select("*, invoice:invoices(*)")
      .eq("id", params.id)
      .single();

    if (fetchError || !reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    if (reservation.status !== "Checked In") {
      return NextResponse.json({ error: "Reservation must be Checked In to check out" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("reservations")
      .update({ status: "Checked Out" })
      .eq("id", params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const invoice = reservation.invoice?.[0];
    if (invoice) {
      await supabase
        .from("invoices")
        .update({ status: "Issued" })
        .eq("id", invoice.id);

      await supabase
        .from("profiles")
        .update({ loyalty_points: Math.floor(reservation.total_nights * 100) })
        .eq("id", reservation.guest_id);
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
