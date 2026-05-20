"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Tag, Plus, Percent, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

const rules = [
  { name: "Eid Holiday", desc: "+30%", period: "Jun 15 - Jun 20", color: "bg-red-100 text-red-700 border-red-200", type: "Premium" },
  { name: "Weekend Rate", desc: "+15%", period: "Year-round weekends", color: "bg-blue-100 text-blue-700 border-blue-200", type: "Surcharge" },
  { name: "Monsoon Discount", desc: "-10%", period: "Jul 1 - Aug 31", color: "bg-emerald-100 text-emerald-700 border-emerald-200", type: "Discount" },
  { name: "New Year Premium", desc: "+40%", period: "Dec 28 - Jan 3", color: "bg-purple-100 text-purple-700 border-purple-200", type: "Premium" },
  { name: "Conference Season", desc: "+20%", period: "Mar 10 - Mar 25", color: "bg-amber-100 text-amber-700 border-amber-200", type: "Surcharge" },
];

export default function AdminPricing() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Configuration</span>
            <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Pricing Rules</h1>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage seasonal pricing rules.</p>
          </div>
          <Button className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 font-bold rounded-xl shadow-lg shadow-yellow-500/20">
            <Plus className="size-4 mr-2" />Add Rule
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {rules.map((r) => (
            <div key={r.name} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl p-5 flex items-center justify-between hover:border-yellow-400/30 hover:shadow-2xl transition-all group">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Tag className="size-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-primary-900 text-lg">{r.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="size-3 text-[oklch(0.5_0.01_75)]" />
                    <p className="text-xs text-[oklch(0.5_0.01_75)]">{r.period}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-900 text-white font-bold text-sm shadow-md">
                  <Percent className="size-3.5" />
                  {r.desc}
                </div>
                <Badge variant="outline" className="border-[oklch(0.88_0.005_75)] text-[oklch(0.45_0.01_75)]">{r.type}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
