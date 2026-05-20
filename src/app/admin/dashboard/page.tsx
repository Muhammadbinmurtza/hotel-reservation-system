"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/layout/app-shell";
import { Building2, CalendarCheck, Users, TrendingUp } from "lucide-react";

const COLORS: Record<string, string> = {
  Available: "from-emerald-400 to-emerald-500",
  Occupied: "from-red-400 to-red-500",
  Maintenance: "from-gray-400 to-gray-500",
  Cleaning: "from-yellow-400 to-yellow-500",
};

export default function AdminDashboard() {
  const { data: reservations } = useQuery({ queryKey: ["admin-reservations"], queryFn: () => fetch("/api/reservations").then((r) => r.json()) });
  const { data: rooms } = useQuery({ queryKey: ["admin-rooms"], queryFn: () => fetch("/api/rooms").then((r) => r.json()) });
  const allRes = reservations?.data || [];
  const allRooms = rooms?.data || [];
  const occupied = allRooms.filter((r: any) => r.status === "Occupied").length;
  const total = allRooms.length;

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Dashboard</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Admin Dashboard</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Full overview of hotel operations.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            { label: "Occupancy Rate", value: `${total ? Math.round((occupied / total) * 100) : 0}%`, sub: `${occupied} of ${total} rooms`, gradient: "from-blue-600 to-indigo-700", icon: <TrendingUp className="size-6" /> },
            { label: "Total Rooms", value: total, sub: "Across all floors", gradient: "from-emerald-500 to-teal-600", icon: <Building2 className="size-6" /> },
            { label: "Checked In", value: allRes.filter((r: any) => r.status === "Checked In").length, sub: "Current guests", gradient: "from-purple-600 to-fuchsia-700", icon: <Users className="size-6" /> },
            { label: "Total Reservations", value: allRes.length, sub: "All time bookings", gradient: "from-yellow-500 to-orange-600", icon: <CalendarCheck className="size-6" /> },
          ].map((s) => (
            <div key={s.label} className={`relative p-7 rounded-3xl bg-gradient-to-br ${s.gradient} text-white overflow-hidden shadow-2xl`}>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">{s.icon}</div>
                <span className="text-5xl font-black">{s.value}</span>
              </div>
              <p className="text-lg font-bold">{s.label}</p>
              <p className="text-sm text-white/50">{s.sub}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Room Status Overview</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-5">
                {["Available", "Occupied", "Maintenance", "Cleaning"].map((status) => {
                  const count = allRooms.filter((r: any) => r.status === status).length;
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-primary-900">{status}</span>
                        <span className="text-sm font-bold text-primary-900">{count} <span className="text-[oklch(0.5_0.01_75)] font-normal">({pct}%)</span></span>
                      </div>
                      <div className="h-3 rounded-full bg-[oklch(0.95_0.005_75)] overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${COLORS[status]}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Recent Activity</CardTitle></CardHeader>
            <CardContent>
              {allRes.length === 0 ? <p className="text-center py-10 text-[oklch(0.5_0.01_75)]">No reservations yet.</p> : (
                <div className="space-y-3">
                  {allRes.slice(0, 5).map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[oklch(0.98_0.005_75)] to-white border border-[oklch(0.93_0.005_75)]">
                      <div><p className="font-bold text-primary-900">{r.reservation_code}</p><p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">{r.guest?.full_name} · Room {r.room?.room_number}</p></div>
                      <span className="text-xs font-bold capitalize px-3 py-1.5 rounded-xl bg-primary-900 text-white">{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
