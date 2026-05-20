"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/layout/navbar";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { CalendarDays, Users, ArrowLeft, CreditCard } from "lucide-react";
import Link from "next/link";

export default function BookRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [requests, setRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const token = useAuthStore((s) => s.token);

  const { data } = useQuery({
    queryKey: ["room", id],
    queryFn: () => fetch(`/api/rooms/${id}`).then((r) => r.json()),
    enabled: !!id,
  });

  const room = data?.data;
  const pricePerNight = room?.room_type?.base_price_per_night || 0;
  const nights = checkIn && checkOut ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))) : 0;
  const total = pricePerNight * nights;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) { toast.error("Please select check-in and check-out dates"); return; }
    if (new Date(checkOut) <= new Date(checkIn)) { toast.error("Check-out must be after check-in"); return; }
    setLoading(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers,
        body: JSON.stringify({ roomId: id, checkInDate: checkIn, checkOutDate: checkOut, adults, children, specialRequests: requests || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Booking failed");
      toast.success("Room booked successfully!");
      router.push("/guest/reservations");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!room) {
    return (
      <div className="min-h-screen bg-[oklch(0.97_0.005_75)]">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="size-16 rounded-3xl bg-white mx-auto flex items-center justify-center shadow-xl mb-4"><CalendarDays className="size-8 text-[oklch(0.7_0.01_75)]" /></div>
          <p className="text-xl font-bold text-primary-900">Loading room details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.005_75)]">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <Link href="/rooms" className="inline-flex items-center gap-2 text-sm text-[oklch(0.5_0.01_75)] hover:text-primary-900 mb-8 transition-colors">
          <ArrowLeft className="size-4" /> Back to rooms
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
              <div className="p-8">
                <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Booking</span>
                <h1 className="text-3xl font-black text-primary-900 mt-2 tracking-tight">Book Room {room.room_number}</h1>
                <p className="text-[oklch(0.5_0.01_75)] mt-2 mb-8">{room.room_type?.name} · {room.floor?.floor_label}</p>

                <form onSubmit={handleBook} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-bold text-primary-900">Check-In Date</Label>
                      <div className="relative">
                        <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                        <Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-bold text-primary-900">Check-Out Date</Label>
                      <div className="relative">
                        <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                        <Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-bold text-primary-900">Adults</Label>
                      <div className="relative">
                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                        <Input type="number" min={1} max={room.room_type?.max_adults || 4} value={adults} onChange={(e) => setAdults(Number(e.target.value))} required className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-bold text-primary-900">Children</Label>
                      <div className="relative">
                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                        <Input type="number" min={0} max={room.room_type?.max_children || 2} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-primary-900">Special Requests (optional)</Label>
                    <textarea value={requests} onChange={(e) => setRequests(e.target.value)} placeholder="Any special requests..." className="w-full h-24 px-4 py-3 rounded-2xl border border-[oklch(0.88_0.005_75)] bg-white text-sm resize-none outline-none focus:border-yellow-400 transition-colors" />
                  </div>

                  <Button type="submit" className="w-full h-13 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-primary-900 font-bold rounded-2xl shadow-xl shadow-yellow-500/25 text-base" disabled={loading}>
                    {loading ? "Booking..." : `Confirm Booking — PKR ${total.toLocaleString()}`}
                  </Button>
                </form>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden sticky top-24">
              <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
              <div className="p-8">
                <h3 className="text-lg font-bold text-primary-900 mb-6">Booking Summary</h3>

                <div className={`h-40 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center mb-6`}>
                  <div className="text-center text-white">
                    <div className="text-5xl font-black tracking-tight opacity-60">{room.room_type?.name?.[0]}</div>
                    <div className="text-lg font-bold mt-1">{room.room_type?.name}</div>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[oklch(0.5_0.01_75)]">Room</span>
                    <span className="font-bold text-primary-900">Room {room.room_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[oklch(0.5_0.01_75)]">Type</span>
                    <span className="font-bold text-primary-900">{room.room_type?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[oklch(0.5_0.01_75)]">Price</span>
                    <span className="font-bold text-yellow-500">PKR {pricePerNight.toLocaleString()}/night</span>
                  </div>
                  {nights > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-[oklch(0.5_0.01_75)]">Nights</span>
                        <span className="font-bold text-primary-900">{nights}</span>
                      </div>
                      <div className="pt-4 border-t border-[oklch(0.93_0.005_75)] flex justify-between">
                        <span className="text-[oklch(0.5_0.01_75)] font-bold">Total</span>
                        <span className="text-2xl font-black text-primary-900">PKR {total.toLocaleString()}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-yellow-50 to-white border border-yellow-100">
                  <div className="flex items-start gap-3">
                    <CreditCard className="size-5 text-yellow-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-primary-900">Secure Booking</p>
                      <p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">Your payment information is encrypted and secure. Pay at the hotel or online.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
