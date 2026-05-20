"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/layout/app-shell";
import { CalendarCheck, LogIn, LogOut, Users } from "lucide-react";

export default function StaffDashboard() {
  const { data } = useQuery({ queryKey: ["staff-reservations"], queryFn: () => fetch("/api/reservations").then((r) => r.json()) });
  const allRes = data?.data || [];
  const today = new Date().toISOString().split("T")[0];
  const arrivals = allRes.filter((r: any) => r.check_in_date === today && r.status === "Confirmed");
  const departures = allRes.filter((r: any) => r.check_out_date === today && r.status === "Checked In");

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Dashboard</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Staff Dashboard</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Today&apos;s overview at Hotel Grand.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            { label: "Arrivals Today", value: arrivals.length, gradient: "from-blue-600 to-indigo-700", icon: <LogIn className="size-6" /> },
            { label: "Departures Today", value: departures.length, gradient: "from-orange-500 to-red-600", icon: <LogOut className="size-6" /> },
            { label: "Checked In", value: allRes.filter((r: any) => r.status === "Checked In").length, gradient: "from-emerald-500 to-teal-600", icon: <Users className="size-6" /> },
            { label: "Total Reservations", value: allRes.length, gradient: "from-purple-600 to-fuchsia-700", icon: <CalendarCheck className="size-6" /> },
          ].map((s) => (
            <div key={s.label} className={`relative p-7 rounded-3xl bg-gradient-to-br ${s.gradient} text-white overflow-hidden shadow-2xl`}>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">{s.icon}</div>
                <span className="text-5xl font-black">{s.value}</span>
              </div>
              <p className="text-lg font-bold">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-400 to-indigo-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Today&apos;s Arrivals</CardTitle></CardHeader>
            <CardContent>
              {arrivals.length === 0 ? <p className="text-center py-10 text-[oklch(0.5_0.01_75)]">No arrivals scheduled for today.</p> : (
                <div className="space-y-3">
                  {arrivals.slice(0, 5).map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-white border border-blue-100">
                      <div><p className="font-bold text-primary-900">{r.guest?.full_name}</p><p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">Room {r.room?.room_number} · {r.reservation_code}</p></div>
                      <span className="text-xs font-bold text-blue-600 bg-blue-100 px-3 py-1.5 rounded-full">{r.check_in_date}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-orange-400 to-red-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Today&apos;s Departures</CardTitle></CardHeader>
            <CardContent>
              {departures.length === 0 ? <p className="text-center py-10 text-[oklch(0.5_0.01_75)]">No departures scheduled for today.</p> : (
                <div className="space-y-3">
                  {departures.slice(0, 5).map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-white border border-orange-100">
                      <div><p className="font-bold text-primary-900">{r.guest?.full_name}</p><p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">Room {r.room?.room_number} · {r.reservation_code}</p></div>
                      <span className="text-xs font-bold text-orange-600 bg-orange-100 px-3 py-1.5 rounded-full">{r.check_out_date}</span>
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
