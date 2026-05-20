import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start") || new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
    const end = searchParams.get("end") || new Date().toISOString().split("T")[0];

    const supabase = createServerClient();
    const { data, error } = await supabase.rpc("get_occupancy_report", {
      p_start_date: start,
      p_end_date: end,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
