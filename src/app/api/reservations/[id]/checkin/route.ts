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

    if (reservation.status !== "Confirmed" && reservation.status !== "Pending") {
      return NextResponse.json({ error: "Reservation must be Confirmed or Pending to check in" }, { status: 400 });
    }

    const invoice = reservation.invoice?.[0];
    if (invoice && invoice.balance_due > 0) {
      return NextResponse.json({ error: "Outstanding balance must be paid before check-in" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("reservations")
      .update({ status: "Checked In" })
      .eq("id", params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
