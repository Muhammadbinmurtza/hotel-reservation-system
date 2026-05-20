"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, CalendarCheck, Receipt, User, DoorOpen, LogIn, LogOut, ClipboardList, Users, Layers, Tag, ChartBar, Star, Shield, Settings } from "lucide-react";

const GUEST_NAV = [
  { label: "Dashboard", href: "/guest/dashboard", icon: <LayoutDashboard className="size-4" /> },
  { label: "My Reservations", href: "/guest/reservations", icon: <CalendarCheck className="size-4" /> },
  { label: "Billing", href: "/guest/billing", icon: <Receipt className="size-4" /> },
  { label: "Profile", href: "/guest/profile", icon: <User className="size-4" /> },
];
const STAFF_NAV = [
  { label: "Dashboard", href: "/staff/dashboard", icon: <LayoutDashboard className="size-4" /> },
  { label: "Reservations", href: "/staff/reservations", icon: <CalendarCheck className="size-4" /> },
  { label: "Check-In", href: "/staff/check-in", icon: <LogIn className="size-4" /> },
  { label: "Check-Out", href: "/staff/check-out", icon: <LogOut className="size-4" /> },
  { label: "Rooms", href: "/staff/rooms", icon: <DoorOpen className="size-4" /> },
  { label: "Billing", href: "/staff/billing", icon: <Receipt className="size-4" /> },
];
const HOUSEKEEPING_NAV = [
  { label: "Dashboard", href: "/housekeeping/dashboard", icon: <LayoutDashboard className="size-4" /> },
  { label: "Tasks", href: "/housekeeping/tasks", icon: <ClipboardList className="size-4" /> },
];
const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="size-4" /> },
  { label: "Users", href: "/admin/users", icon: <Users className="size-4" /> },
  { label: "Rooms", href: "/admin/rooms", icon: <DoorOpen className="size-4" /> },
  { label: "Room Types", href: "/admin/room-types", icon: <Layers className="size-4" /> },
  { label: "Pricing", href: "/admin/pricing", icon: <Tag className="size-4" /> },
  { label: "Reports", href: "/admin/reports", icon: <ChartBar className="size-4" /> },
  { label: "Reviews", href: "/admin/reviews", icon: <Star className="size-4" /> },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: <Shield className="size-4" /> },
  { label: "Settings", href: "/admin/settings", icon: <Settings className="size-4" /> },
];

const roleNavMap: Record<string, any[]> = { guest: GUEST_NAV, receptionist: STAFF_NAV, housekeeping: HOUSEKEEPING_NAV, admin: [...ADMIN_NAV, ...STAFF_NAV] };

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  if (!user) return null;
  const navItems = roleNavMap[user.role] || [];

  return (
    <aside className="w-64 border-r border-[oklch(0.9_0.005_75)] bg-white min-h-[calc(100vh-3.5rem)] p-4 hidden lg:flex lg:flex-col">
      <div className="mb-6 px-2 pb-5 border-b border-[oklch(0.93_0.005_75)]">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-md shadow-yellow-500/20">
            <span className="text-sm font-extrabold text-primary-900">{user.fullName?.split(" ").map(n => n[0]).join("") || "U"}</span>
          </div>
          <div>
            <p className="text-sm font-bold text-primary-900 truncate max-w-[130px]">{user.fullName}</p>
            <p className="text-xs text-[oklch(0.5_0.01_75)] capitalize">{user.role}</p>
          </div>
        </div>
      </div>
      <nav className="space-y-1 flex-1">
        {navItems.map((item: any) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all", isActive ? "bg-primary-900 text-white shadow-md" : "text-[oklch(0.45_0.01_75)] hover:bg-[oklch(0.96_0.005_75)] hover:text-primary-900")}>
              {item.icon}{item.label}
            </Link>
          );
        })}
      </nav>
      <div className="pt-4 border-t border-[oklch(0.93_0.005_75)] mt-4">
        <Button variant="ghost" size="sm" className="w-full justify-start text-[oklch(0.45_0.01_75)] hover:text-red-600 hover:bg-red-50 rounded-xl" onClick={logout}>
          <LogOut className="size-4 mr-2" />Sign Out
        </Button>
      </div>
    </aside>
  );
}
