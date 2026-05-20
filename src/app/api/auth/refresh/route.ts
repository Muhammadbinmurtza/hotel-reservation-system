import { NextRequest, NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/supabaseAnon";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get("hrs_refresh_token")?.value;
    if (!refreshToken) {
      return NextResponse.json({ error: "No refresh token" }, { status: 401 });
    }

    const supabase = createAnonClient();
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    const response = NextResponse.json({
      data: { access_token: data.session?.access_token },
      status: 200,
    });

    response.cookies.set("hrs_access_token", data.session!.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: data.session!.expires_in,
      path: "/",
    });

    response.cookies.set("hrs_refresh_token", data.session!.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
