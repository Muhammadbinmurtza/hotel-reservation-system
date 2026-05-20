import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("maintenance_requests")
      .select("*, room:rooms(*), reporter:profiles!reported_by(*), assignee:profiles!assigned_to(*)")
      .order("created_at", { ascending: false });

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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("maintenance_requests")
      .insert({ ...body, reported_by: user.sub })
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
