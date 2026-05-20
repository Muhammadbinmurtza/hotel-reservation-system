import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROLE_ROUTES: Record<string, string[]> = {
  "/guest": ["guest", "admin"],
  "/staff": ["receptionist", "admin"],
  "/housekeeping": ["housekeeping", "admin"],
  "/admin": ["admin"],
};

function getRoutePattern(path: string): string | null {
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  const base = "/" + segments[0];
  return Object.keys(ROLE_ROUTES).find((route) => base.startsWith(route)) || null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
    return NextResponse.next();
  }

  const matchedRoute = getRoutePattern(pathname);
  if (!matchedRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get("hrs_access_token")?.value;
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64));
    const userRole = decoded.role || "guest";
    const allowedRoles = ROLE_ROUTES[matchedRoute];

    if (!allowedRoles.includes(userRole)) {
      if (userRole === "admin") {
        return NextResponse.next();
      }
      return NextResponse.redirect(new URL("/403", request.url));
    }
  } catch {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/guest/:path*", "/staff/:path*", "/housekeeping/:path*", "/admin/:path*"],
};
