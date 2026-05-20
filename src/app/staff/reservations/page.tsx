"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { CalendarCheck, CalendarDays, UserCheck, XCircle } from "lucide-react";

export default function StaffReservations() {
  const { data, isLoading } = useQuery({ queryKey: ["staff-reservations"], queryFn: () => fetch("/api/reservations").then((r) => r.json()) });
  const reservations = data?.data || [];

  const statusColors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-700 border-yellow-200", Confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
    "Checked In": "bg-blue-100 text-blue-700 border-blue-200", "Checked Out": "bg-gray-100 text-gray-700 border-gray-200",
    Cancelled: "bg-red-100 text-red-700 border-red-200", "No Show": "bg-rose-100 text-rose-700 border-rose-200",
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Operations</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Reservations</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View and manage all guest reservations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <CalendarCheck className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.length}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <CalendarDays className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => ["Confirmed", "Pending"].includes(r.status)).length}</p><p className="text-sm text-white/60">Upcoming</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center gap-4 shadow-xl">
            <UserCheck className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => r.status === "Checked In").length}</p><p className="text-sm text-white/60">Active</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center gap-4 shadow-xl">
            <XCircle className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => r.status === "Cancelled").length}</p><p className="text-sm text-white/60">Cancelled</p></div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-[oklch(0.95_0.005_75)] animate-pulse" />)}</div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-5"><CalendarCheck className="size-8 text-primary-900" /></div>
            <p className="text-xl font-bold text-primary-900">No reservations</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            {reservations.map((r: any, i: number) => (
              <div key={r.id} className={`flex items-center gap-4 p-4 ${i < reservations.length - 1 ? "border-b border-[oklch(0.93_0.005_75)]" : ""} hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all`}>
                <div className="size-11 rounded-xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 font-bold text-xs shadow-md">
                  {r.reservation_code?.slice(-4)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-primary-900 truncate">{r.guest?.full_name || "Unknown"}</p>
                  <div className="flex items-center gap-2 text-xs text-[oklch(0.5_0.01_75)] mt-0.5">
                    <span>{r.reservation_code}</span>
                    <span>&middot;</span>
                    <span>Room {r.room?.room_number}</span>
                    <span>&middot;</span>
                    <span>{r.check_in_date} → {r.check_out_date}</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[r.status] || "bg-gray-100"}`}>{r.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
