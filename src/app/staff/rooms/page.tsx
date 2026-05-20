"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { DoorOpen, Building2, Sparkles, Wrench } from "lucide-react";

const gradients = ["from-blue-600 to-indigo-700", "from-violet-600 to-purple-700", "from-yellow-500 to-orange-600", "from-emerald-500 to-teal-600", "from-rose-500 to-pink-600"];
const statusColors: Record<string, string> = {
  Available: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Occupied: "bg-red-100 text-red-700 border-red-200",
  Maintenance: "bg-gray-100 text-gray-700 border-gray-200",
  Cleaning: "bg-amber-100 text-amber-700 border-amber-200",
};

export default function StaffRooms() {
  const { data } = useQuery({ queryKey: ["staff-rooms"], queryFn: () => fetch("/api/rooms").then((r) => r.json()) });
  const rooms = data?.data || [];

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Operations</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Rooms</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View room status and details.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <Building2 className="size-8 opacity-60" /><div><p className="text-2xl font-black">{rooms.length}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <Sparkles className="size-8 opacity-60" /><div><p className="text-2xl font-black">{rooms.filter((r: any) => r.status === "Available").length}</p><p className="text-sm text-white/60">Available</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center gap-4 shadow-xl">
            <DoorOpen className="size-8 opacity-60" /><div><p className="text-2xl font-black">{rooms.filter((r: any) => r.status === "Occupied").length}</p><p className="text-sm text-white/60">Occupied</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center gap-4 shadow-xl">
            <Wrench className="size-8 opacity-60" /><div><p className="text-2xl font-black">{rooms.filter((r: any) => r.status === "Cleaning" || r.status === "Maintenance").length}</p><p className="text-sm text-white/60">Attention</p></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room: any, idx: number) => (
            <div key={room.id} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden group hover:border-yellow-400/30 hover:shadow-2xl transition-all">
              <div className={`h-24 bg-gradient-to-br ${gradients[idx % gradients.length]} flex items-center justify-center relative`}>
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M0 0h40v40H0z'/%3E%3C/g%3E%3C/svg%3E")` }} />
                <DoorOpen className="size-8 text-white/40" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="size-9 rounded-xl bg-primary-900 flex items-center justify-center text-yellow-400 font-bold text-xs">{room.room_number}</div>
                    <div><p className="font-bold text-primary-900">{room.room_type?.name}</p><p className="text-xs text-[oklch(0.5_0.01_75)]">{room.floor?.floor_label}</p></div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[room.status] || "bg-gray-100"}`}>{room.status}</span>
                </div>
                <p className="text-xs text-[oklch(0.5_0.01_75)]">{room.is_smoking ? "Smoking" : "Non-smoking"} &middot; PKR {room.room_type?.base_price_per_night?.toLocaleString()}/night</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
