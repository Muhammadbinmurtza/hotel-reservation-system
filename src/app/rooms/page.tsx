"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/navbar";
import { Search } from "lucide-react";

const gradients = [
  "from-blue-600 to-indigo-700",
  "from-violet-600 to-purple-700",
  "from-yellow-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-sky-600 to-blue-700",
  "from-cyan-500 to-teal-600",
  "from-fuchsia-500 to-purple-600",
];

const statusStyles: Record<string, string> = {
  Available: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Occupied: "bg-red-500/10 text-red-400 border-red-500/20",
  Maintenance: "bg-white/10 text-white/60 border-white/10",
  Cleaning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  "Out of Order": "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

export default function RoomsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => fetch("/api/rooms").then((r) => r.json()),
  });

  const rooms = data?.data || [];
  const filtered = rooms.filter((r: any) => {
    const matchSearch = r.room_number?.toLowerCase().includes(search.toLowerCase()) ||
      r.room_type?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[oklch(0.97_0.005_75)]">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Accommodations</span>
          <h1 className="text-5xl font-black text-primary-900 mt-3 tracking-tight">Our Rooms</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-3 text-lg">Browse our selection of beautifully appointed rooms and suites.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
            <Input
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl text-base"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v === "all" ? null : v)}>
              <SelectTrigger className="bg-white h-12 rounded-2xl border-[oklch(0.88_0.005_75)]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Occupied">Occupied</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Cleaning">Cleaning</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-96 rounded-3xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-32">
            <div className="size-20 rounded-3xl bg-white mx-auto flex items-center justify-center shadow-xl mb-6">
              <Search className="size-8 text-[oklch(0.7_0.01_75)]" />
            </div>
            <p className="text-xl font-semibold text-primary-900">No rooms found</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((room: any, idx: number) => (
              <div key={room.id} className="group bg-white rounded-3xl overflow-hidden border border-[oklch(0.92_0.005_75)] hover:border-yellow-400/30 hover:shadow-2xl hover:shadow-yellow-500/10 transition-all duration-500">
                <div className={`h-52 bg-gradient-to-br ${gradients[idx % gradients.length]} relative overflow-hidden`}>
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusStyles[room.status] || "bg-white/10 text-white"}`}>{room.status}</span>
                  </div>
                  <div className="absolute bottom-5 left-6 text-white">
                    <p className="text-xs font-medium text-white/50 uppercase tracking-wider">{room.floor?.floor_label}</p>
                    <p className="text-3xl font-black tracking-tight">Room {room.room_number}</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-primary-900">{room.room_type?.name}</h3>
                    <span className="text-2xl font-black text-yellow-500">
                      PKR {room.room_type?.base_price_per_night?.toLocaleString()}
                      <span className="text-sm font-normal text-[oklch(0.6_0.01_75)]">/night</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {room.room_type?.amenities?.map((a: string) => (
                      <Badge key={a} variant="outline" className="rounded-xl border-[oklch(0.88_0.005_75)] text-[oklch(0.45_0.01_75)] bg-[oklch(0.97_0.005_75)]">{a}</Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-[oklch(0.93_0.005_75)]">
                    <div className="flex items-center gap-2 text-xs text-[oklch(0.5_0.01_75)]">
                      <span className={`inline-block size-2 rounded-full ${room.is_smoking ? "bg-yellow-400" : "bg-emerald-400"}`} />
                      {room.is_smoking ? "Smoking" : "Non-smoking"} &middot; Up to {room.room_type?.max_adults} adults
                    </div>
                    <a href={room.status === "Available" ? `/rooms/${room.id}/book` : "#"} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      room.status === "Available"
                        ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 hover:from-yellow-300 hover:to-yellow-400 shadow-lg shadow-yellow-500/20"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}>
                      {room.status === "Available" ? "Book Now" : room.status}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
