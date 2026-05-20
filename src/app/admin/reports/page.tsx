"use client";

import { AppShell } from "@/components/layout/app-shell";

import { ChartBar, TrendingUp, DollarSign, Users } from "lucide-react";

export default function AdminReports() {
  const reports = [
    { title: "Occupancy Report", desc: "View room occupancy rates over time.", icon: <TrendingUp className="size-6" />, gradient: "from-blue-600 to-indigo-700" },
    { title: "Revenue Report", desc: "Track revenue, payments, and financials.", icon: <DollarSign className="size-6" />, gradient: "from-emerald-500 to-teal-600" },
    { title: "Housekeeping Report", desc: "Housekeeping task completion metrics.", icon: <Users className="size-6" />, gradient: "from-yellow-500 to-orange-600" },
    { title: "Reviews Report", desc: "Guest ratings and feedback analysis.", icon: <ChartBar className="size-6" />, gradient: "from-purple-600 to-fuchsia-700" },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Analytics</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Reports</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View hotel performance analytics.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((r) => (
            <div key={r.title} className="group bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden hover:border-yellow-400/30 transition-all cursor-pointer">
              <div className={`h-2 bg-gradient-to-r ${r.gradient}`} />
              <div className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`size-12 rounded-2xl bg-gradient-to-br ${r.gradient} flex items-center justify-center shadow-lg`}>
                    <div className="text-white">{r.icon}</div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary-900">{r.title}</h3>
                    <p className="text-sm text-[oklch(0.5_0.01_75)]">{r.desc}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
