import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("reservations")
      .select("*, room:rooms(*, room_type:room_types(*), floor:floors(*)), guest:profiles!guest_id(*), invoice:invoices(*, line_items:invoice_line_items(*), payments:payments(*)), amenities:reservation_amenities(*, amenity:amenity_catalog(*))")
      .eq("id", params.id)
      .single();

    if (error) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    if (user.role === "guest" && data.guest_id !== user.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyJWT(req);
    if (!user || !["receptionist", "admin"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("reservations")
      .update(body)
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
