import { NextRequest, NextResponse } from "next/server";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("Authorization");
  const cookieToken = req.cookies.get("hrs_access_token")?.value;

  const user = await verifyJWT(req);

  return NextResponse.json({
    hasAuthHeader: !!authHeader,
    hasCookie: !!cookieToken,
    cookiePreview: cookieToken ? cookieToken.substring(0, 20) + "..." : null,
    user,
  });
}
