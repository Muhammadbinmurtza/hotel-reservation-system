"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Navbar() {
  const { isAuthenticated, user } = useAuthStore();
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-[oklch(0.9_0.005_75)] shadow-sm">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="size-8 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-md shadow-yellow-500/20">
            <span className="text-primary-900 font-extrabold text-xs">HG</span>
          </div>
          <span className="text-lg font-bold text-primary-900">Hotel Grand</span>
        </Link>
        <nav className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="hidden sm:flex items-center gap-2.5 text-sm">
                <Avatar size="sm" className="ring-2 ring-yellow-400/20">
                  <AvatarFallback className="bg-gradient-to-br from-yellow-300 to-yellow-500 text-primary-900 font-bold text-xs">
                    {user.fullName?.split(" ").map(n => n[0]).join("") || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-primary-900 font-semibold">{user.fullName}</span>
                <span className="px-2 py-0.5 rounded-md bg-primary-900 text-white text-xs font-semibold capitalize">{user.role}</span>
              </div>
              <Button variant="outline" size="sm" onClick={logout} className="border-[oklch(0.88_0.005_75)] text-[oklch(0.45_0.01_75)] hover:bg-[oklch(0.96_0.005_75)] rounded-xl">Sign Out</Button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-[oklch(0.5_0.01_75)] hover:text-primary-900 transition-colors">Sign In</Link>
              <Link href="/register" className="text-sm font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-4 py-1.5 rounded-xl hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-md shadow-yellow-500/20">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
