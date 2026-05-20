import { NextRequest, NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/supabaseAnon";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const supabase = createAnonClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    const serverClient = createServerClient();
    const { data: profile } = await serverClient
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", data.user.id)
      .single();

    const response = NextResponse.json({
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
          role: profile?.role || "guest",
          fullName: profile?.full_name || "Guest",
        },
        token: data.session?.access_token,
        expiresAt: data.session?.expires_at,
      },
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
