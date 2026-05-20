import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { registerSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const { email, password, fullName, phone } = parsed.data;
    const supabase = createServerClient();

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone },
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone })
      .eq("id", authData.user.id)
      .select("id, full_name, role")
      .single();

    return NextResponse.json({
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: profile?.role || "guest",
          fullName: profile?.full_name || fullName,
        },
      },
      status: 201,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
