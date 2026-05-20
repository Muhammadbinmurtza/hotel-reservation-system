"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CalendarCheck, CalendarDays, DoorOpen, XCircle } from "lucide-react";

export default function GuestReservations() {
  const { data, isLoading, refetch } = useQuery({ queryKey: ["guest-reservations"], queryFn: () => fetch("/api/reservations").then((r) => r.json()) });
  const reservations = data?.data || [];

  const handleCancel = async (id: string) => {
    try {
      const res = await fetch(`/api/reservations/${id}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: "Guest requested cancellation" }) });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success("Reservation cancelled");
      refetch();
    } catch (err: any) { toast.error(err.message); }
  };

  const statusColors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-700 border-yellow-200", Confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
    "Checked In": "bg-blue-100 text-blue-700 border-blue-200", "Checked Out": "bg-gray-100 text-gray-700 border-gray-200",
    Cancelled: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Bookings</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">My Reservations</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View and manage your bookings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <CalendarCheck className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.length}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <CalendarDays className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => ["Confirmed", "Pending", "Checked In"].includes(r.status)).length}</p><p className="text-sm text-white/60">Active</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-500 to-gray-600 text-white flex items-center gap-4 shadow-xl">
            <DoorOpen className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => ["Checked Out", "Cancelled"].includes(r.status)).length}</p><p className="text-sm text-white/60">Past</p></div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-[oklch(0.95_0.005_75)] animate-pulse" />)}</div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-5">
              <CalendarCheck className="size-8 text-primary-900" />
            </div>
            <p className="text-xl font-bold text-primary-900">No reservations yet</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Start by exploring our rooms and booking your first stay.</p>
            <a href="/rooms" className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-6 py-3 rounded-2xl font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-xl shadow-yellow-500/25">
              Browse Rooms
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reservations.map((r: any) => (
              <div key={r.id} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden hover:border-yellow-400/30 hover:shadow-2xl transition-all">
                <div className="h-1.5 bg-gradient-to-r from-yellow-300 to-yellow-500" />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="size-11 rounded-2xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 font-bold shadow-md">
                        {r.reservation_code?.slice(-4)}
                      </div>
                      <div>
                        <p className="text-lg font-bold text-primary-900">{r.reservation_code}</p>
                        <p className="text-xs text-[oklch(0.5_0.01_75)] mt-0.5">Room {r.room?.room_number} · {r.room?.room_type?.name}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${statusColors[r.status] || "bg-gray-100"}`}>{r.status}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div><span className="text-[oklch(0.5_0.01_75)] text-xs">Check In</span><p className="font-bold text-primary-900">{r.check_in_date}</p></div>
                    <div><span className="text-[oklch(0.5_0.01_75)] text-xs">Check Out</span><p className="font-bold text-primary-900">{r.check_out_date}</p></div>
                    <div><span className="text-[oklch(0.5_0.01_75)] text-xs">Nights</span><p className="font-bold text-primary-900">{r.total_nights}</p></div>
                    <div><span className="text-[oklch(0.5_0.01_75)] text-xs">Guests</span><p className="font-bold text-primary-900">{r.adults} Adults{r.children ? `, ${r.children} Children` : ""}</p></div>
                  </div>
                  {["Pending", "Confirmed"].includes(r.status) && (
                    <div className="pt-4 border-t border-[oklch(0.93_0.005_75)]">
                      <Button variant="destructive" size="sm" onClick={() => handleCancel(r.id)} className="rounded-xl">
                        <XCircle className="size-3.5 mr-1.5" />Cancel Reservation
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
