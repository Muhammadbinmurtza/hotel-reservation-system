import { NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/supabaseAnon";

export async function POST() {
  try {
    const supabase = createAnonClient();
    await supabase.auth.signOut();

    const response = NextResponse.json({ data: { message: "Logged out" }, status: 200 });

    response.cookies.set("hrs_access_token", "", { maxAge: 0, path: "/" });
    response.cookies.set("hrs_refresh_token", "", { maxAge: 0, path: "/" });

    return response;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
