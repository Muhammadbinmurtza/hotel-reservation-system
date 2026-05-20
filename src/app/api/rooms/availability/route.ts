import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { room_type_id, check_in, check_out } = body;

    if (!room_type_id || !check_in || !check_out) {
      return NextResponse.json({ error: "Missing required fields: room_type_id, check_in, check_out" }, { status: 400 });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase.rpc("check_room_availability", {
      p_room_type_id: room_type_id,
      p_check_in: check_in,
      p_check_out: check_out,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
