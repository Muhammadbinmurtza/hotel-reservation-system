import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";

export interface JwtPayload {
  sub: string;
  role: string;
  email: string;
}

export async function verifyJWT(req: NextRequest): Promise<JwtPayload | null> {
  const authHeader = req.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "") || req.cookies.get("hrs_access_token")?.value;

  if (!token) return null;

  try {
    const supabase = createServerClient();

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData?.user) return null;

    const sub = userData.user.id;
    const email = userData.user.email || "";

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", sub)
      .single();

    return {
      sub,
      role: profile?.role || "guest",
      email,
    };
  } catch {
    return null;
  }
}

export function requireRole(...roles: string[]) {
  return async (req: NextRequest) => {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!roles.includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return user;
  };
}
