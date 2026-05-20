import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const supabase = createServerClient();
    const { searchParams } = new URL(req.url);
    const typeId = searchParams.get("type_id");
    const status = searchParams.get("status");

    let query = supabase
      .from("rooms")
      .select("*, floor:floors(*), room_type:room_types(*)");

    if (typeId) query = query.eq("room_type_id", typeId);
    if (status) query = query.eq("status", status);

    const { data, error } = await query.order("room_number");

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
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("rooms")
      .insert(body)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
