import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";
import { createReservationSchema } from "@/lib/validations/reservations";

export async function GET(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createServerClient();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const guestId = searchParams.get("guest_id");

    let query = supabase
      .from("reservations")
      .select("*, room:rooms(*, room_type:room_types(*)), guest:profiles!guest_id(*)");

    if (user.role === "guest") {
      query = query.eq("guest_id", user.sub);
    }
    if (status) query = query.eq("status", status);
    if (guestId && ["receptionist", "admin"].includes(user.role)) {
      query = query.eq("guest_id", guestId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized - not logged in" }, { status: 401 });
    }
    if (!["guest", "receptionist", "admin"].includes(user.role)) {
      return NextResponse.json({ error: `Forbidden - role '${user.role}' not allowed` }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const { roomId, checkInDate, checkOutDate, adults, children, bookingSource, specialRequests, amenityIds } = parsed.data;
    const supabase = createServerClient();

    const { data: config } = await supabase
      .from("hotel_config")
      .select("tax_rate_pct")
      .limit(1)
      .single();

    const taxRate = (config?.tax_rate_pct || 16) / 100;

    const nights = Math.max(1, Math.round((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (86400000)));
    const weeklyBreakdown: { date: string; price: number }[] = [];
    let subtotal = 0;

    const { data: priceData, error: priceError } = await supabase.rpc("calculate_reservation_price", {
      p_room_id: roomId, p_check_in: checkInDate, p_check_out: checkOutDate,
    });

    if (priceError || !priceData) {
      const { data: roomPrice } = await supabase.from("rooms").select("room_type:room_type_id(base_price_per_night)").eq("id", roomId).single();
      const basePrice = (roomPrice as any)?.room_type?.base_price_per_night || 5000;
      subtotal = basePrice * nights;
      const d = new Date(checkInDate);
      for (let i = 0; i < nights; i++) {
        weeklyBreakdown.push({ date: d.toISOString().split("T")[0], price: basePrice });
        d.setDate(d.getDate() + 1);
      }
    }

    const { data: codeData } = await supabase.rpc("generate_reservation_code");
    const reservationCode = codeData || `HRS-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const guestId = user.role === "guest" ? user.sub : body.guestId || user.sub;

    const { data: reservation, error: resError } = await supabase
      .from("reservations")
      .insert({
        reservation_code: reservationCode,
        guest_id: guestId,
        room_id: roomId,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        adults,
        children: children || 0,
        status: "Pending",
        booking_source: bookingSource || "Website",
        special_requests: specialRequests || null,
        created_by: user.sub,
      })
      .select()
      .single();

    if (resError) {
      return NextResponse.json({ error: resError.message }, { status: 400 });
    }

    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;

    const { data: invoice, error: invError } = await supabase
      .from("invoices")
      .insert({
        invoice_number: invoiceNumber,
        reservation_id: reservation.id,
        guest_id: guestId,
        status: "Draft",
        created_by: user.sub,
      })
      .select()
      .single();

    if (invError) {
      await supabase.from("reservations").delete().eq("id", reservation.id);
      return NextResponse.json({ error: invError.message }, { status: 400 });
    }

    const nightlyBreakdown = priceData?.nightly_breakdown || weeklyBreakdown;
    const taxAmount = priceData?.tax || Math.round(subtotal * taxRate * 100) / 100;

    for (const night of nightlyBreakdown) {
      await supabase.from("invoice_line_items").insert({
        invoice_id: invoice.id,
        item_type: "Room Charge",
        description: `Room charge for ${night.date}`,
        quantity: 1,
        unit_price: night.price,
      });
    }

    await supabase.from("invoice_line_items").insert({
      invoice_id: invoice.id,
      item_type: "Tax",
      description: `Sales Tax @ ${taxRate * 100}%`,
      quantity: 1,
      unit_price: taxAmount,
    });

    if (amenityIds && amenityIds.length > 0) {
      const { data: amenities } = await supabase
        .from("amenity_catalog")
        .select("id, name, price")
        .in("id", amenityIds);

      for (const amenity of amenities || []) {
        await supabase.from("invoice_line_items").insert({
          invoice_id: invoice.id,
          item_type: "Amenity",
          description: amenity.name,
          quantity: 1,
          unit_price: amenity.price,
        });
      }
    }

    return NextResponse.json({
      data: {
        reservation,
        invoice,
      },
      status: 201,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
