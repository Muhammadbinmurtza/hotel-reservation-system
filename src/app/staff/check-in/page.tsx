"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { LogIn, Search, CalendarDays, DoorOpen } from "lucide-react";

export default function StaffCheckIn() {
  const [search, setSearch] = useState("");
  const { data, refetch } = useQuery({ queryKey: ["staff-checkin"], queryFn: () => fetch("/api/reservations?status=Confirmed").then((r) => r.json()) });
  const reservations = data?.data?.filter((r: any) =>
    r.reservation_code?.toLowerCase().includes(search.toLowerCase()) ||
    r.guest?.full_name?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const handleCheckIn = async (id: string) => {
    try {
      const res = await fetch(`/api/reservations/${id}/checkin`, { method: "POST" });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success("Guest checked in successfully");
      refetch();
    } catch (err: any) { toast.error(err.message); }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Operations</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Check-In</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Process guest arrivals.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <LogIn className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.length}</p><p className="text-sm text-white/60">Awaiting Check-In</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <CalendarDays className="size-8 opacity-60" /><div><p className="text-2xl font-black">{new Date().toLocaleDateString()}</p><p className="text-sm text-white/60">Today</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center gap-4 shadow-xl">
            <DoorOpen className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reservations.filter((r: any) => r.check_in_date === new Date().toISOString().split("T")[0]).length}</p><p className="text-sm text-white/60">Due Today</p></div>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
          <Input placeholder="Search by guest name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-11 h-13 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl text-base shadow-sm" />
        </div>

        {reservations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-emerald-200 to-emerald-400 flex items-center justify-center mx-auto mb-5"><LogIn className="size-8 text-primary-900" /></div>
            <p className="text-xl font-bold text-primary-900">No arrivals found</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">{search ? "Try a different search term." : "No confirmed reservations ready for check-in."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reservations.map((r: any) => (
              <Card key={r.id} className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden hover:border-emerald-400/30 hover:shadow-2xl transition-all">
                <div className="h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500" />
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="size-12 rounded-2xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 font-bold text-lg shadow-md">
                        {r.guest?.full_name?.split(" ").map((n: string) => n[0]).join("") || "G"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-bold text-primary-900">{r.guest?.full_name}</p>
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 capitalize">{r.status}</Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-[oklch(0.5_0.01_75)]">
                          <span className="flex items-center gap-1"><DoorOpen className="size-3.5" />Room {r.room?.room_number}</span>
                          <span className="flex items-center gap-1"><CalendarDays className="size-3.5" />{r.check_in_date} → {r.check_out_date}</span>
                        </div>
                        <p className="text-xs text-[oklch(0.5_0.01_75)] mt-0.5">{r.reservation_code}</p>
                      </div>
                    </div>
                    <Button onClick={() => handleCheckIn(r.id)} className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 px-8 h-12 text-base hover:from-emerald-400 hover:to-teal-500 transition-all">
                      <LogIn className="size-4 mr-2" />Check In
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
