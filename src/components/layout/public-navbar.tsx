"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function PublicNavbar() {
  const { isAuthenticated, user } = useAuthStore();
  const { logout } = useAuth();

  const roleRoute = user?.role === "admin" ? "/admin/dashboard"
    : user?.role === "receptionist" ? "/staff/dashboard"
    : user?.role === "housekeeping" ? "/housekeeping/dashboard"
    : "/guest/dashboard";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-primary-900/95 backdrop-blur-md border-b border-white/5">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <span className="text-primary-900 font-extrabold text-sm">HG</span>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Hotel Grand</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/rooms" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Rooms</Link>
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link href={roleRoute} className="flex items-center gap-2.5">
                <Avatar size="sm" className="ring-2 ring-yellow-400/30">
                  <AvatarFallback className="bg-gradient-to-br from-yellow-300 to-yellow-500 text-primary-900 font-bold text-xs">
                    {user.fullName?.split(" ").map(n => n[0]).join("") || "U"}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <span className="text-sm text-white/50 hidden sm:inline">{user.fullName}</span>
              <button onClick={logout} className="text-sm font-medium text-white/50 hover:text-white transition-colors">Sign Out</button>
            </div>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Sign In</Link>
              <Link href="/register" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Sign Up</Link>
              <Link href="/rooms" className="text-sm font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-5 py-2 rounded-xl hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-lg shadow-yellow-500/30">Book Now</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
