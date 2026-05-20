"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Layers, Plus, Users, BedDouble, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";

const types = [
  { name: "Standard", price: "5,000", capacity: "2 Adults, 1 Child", beds: "Double", area: "250 sqft", features: ["WiFi", "AC", "TV"], gradient: "from-blue-600 to-indigo-700" },
  { name: "Deluxe", price: "8,000", capacity: "2 Adults, 2 Children", beds: "King", area: "350 sqft", features: ["WiFi", "AC", "Mini Bar", "TV", "Safe"], gradient: "from-violet-600 to-purple-700" },
  { name: "Executive", price: "12,000", capacity: "2 Adults, 1 Child", beds: "King", area: "400 sqft", features: ["WiFi", "AC", "Mini Bar", "TV", "Safe", "Work Desk"], gradient: "from-sky-600 to-blue-700" },
  { name: "Suite", price: "15,000", capacity: "3 Adults, 2 Children", beds: "King", area: "550 sqft", features: ["WiFi", "AC", "Mini Bar", "TV", "Safe", "Jacuzzi", "Living Area"], gradient: "from-yellow-500 to-orange-600" },
  { name: "Presidential", price: "25,000", capacity: "4 Adults, 2 Children", beds: "King", area: "800 sqft", features: ["WiFi", "AC", "Mini Bar", "TV", "Safe", "Jacuzzi", "Living Area", "Dining Area", "Butler Service"], gradient: "from-rose-500 to-pink-600" },
];

export default function AdminRoomTypes() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Configuration</span>
            <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Room Types</h1>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage room categories and pricing.</p>
          </div>
          <Button className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 font-bold rounded-xl shadow-lg shadow-yellow-500/20">
            <Plus className="size-4 mr-2" />Add Type
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {types.map((t) => (
            <Card key={t.name} className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden group hover:border-yellow-400/30 hover:shadow-2xl transition-all duration-300">
              <div className={`h-36 bg-gradient-to-br ${t.gradient} relative overflow-hidden flex items-center justify-center`}>
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M0 0h40v40H0z'/%3E%3C/g%3E%3C/svg%3E")` }} />
                <Layers className="size-12 text-white/40 group-hover:scale-110 transition-transform" />
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold text-primary-900">{t.name}</CardTitle>
                  <span className="text-2xl font-black text-yellow-500">PKR {t.price}<span className="text-sm font-normal text-[oklch(0.6_0.01_75)]">/night</span></span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 mb-4 text-xs text-[oklch(0.5_0.01_75)]">
                  <span className="flex items-center gap-1"><Users className="size-3.5" />{t.capacity}</span>
                  <span className="flex items-center gap-1"><BedDouble className="size-3.5" />{t.beds}</span>
                  <span className="flex items-center gap-1"><Maximize className="size-3.5" />{t.area}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {t.features.map((f) => <Badge key={f} variant="outline" className="rounded-lg bg-[oklch(0.97_0.005_75)] border-[oklch(0.88_0.005_75)] text-[oklch(0.4_0.01_75)] font-medium">{f}</Badge>)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
