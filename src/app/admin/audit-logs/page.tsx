"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Shield, UserCheck, Database, Clock } from "lucide-react";

const logs = [
  { user: "Admin User", action: "UPDATE", table: "reservations", time: "2 min ago", gradient: "from-blue-500 to-indigo-600" },
  { user: "Fatima Khan", action: "INSERT", table: "payments", time: "15 min ago", gradient: "from-emerald-500 to-teal-600" },
  { user: "System", action: "UPDATE", table: "rooms", time: "1 hour ago", gradient: "from-gray-500 to-gray-600" },
  { user: "Ali Raza", action: "INSERT", table: "reviews", time: "3 hours ago", gradient: "from-yellow-500 to-orange-600" },
  { user: "Admin User", action: "UPDATE", table: "invoices", time: "5 hours ago", gradient: "from-purple-500 to-fuchsia-600" },
];

const actionColors: Record<string, string> = {
  UPDATE: "bg-blue-100 text-blue-700", INSERT: "bg-emerald-100 text-emerald-700",
  DELETE: "bg-red-100 text-red-700", SELECT: "bg-gray-100 text-gray-700",
};

export default function AdminAuditLogs() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Security</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Audit Logs</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Track all system changes and activity.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <Shield className="size-8 opacity-60" /><div><p className="text-2xl font-black">{logs.length}</p><p className="text-sm text-white/60">Total Events</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <UserCheck className="size-8 opacity-60" /><div><p className="text-2xl font-black">{logs.filter(l => l.action === "INSERT").length}</p><p className="text-sm text-white/60">Inserts</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 text-white flex items-center gap-4 shadow-xl">
            <Database className="size-8 opacity-60" /><div><p className="text-2xl font-black">{logs.filter(l => l.action === "UPDATE").length}</p><p className="text-sm text-white/60">Updates</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white flex items-center gap-4 shadow-xl">
            <Clock className="size-8 opacity-60" /><div><p className="text-2xl font-black">Real-time</p><p className="text-sm text-white/60">Monitoring</p></div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
          {logs.map((log, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-[oklch(0.93_0.005_75)] last:border-0 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all">
              <div className="relative">
                <div className="size-11 rounded-2xl bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center shadow-md">
                  <Shield className="size-5 text-white" />
                </div>
                {i < logs.length - 1 && <div className="absolute top-full left-1/2 -translate-x-1/2 w-px h-4 bg-[oklch(0.9_0.005_75)]" />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-primary-900">{log.user}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${actionColors[log.action] || "bg-gray-100 text-gray-700"}`}>{log.action}</span>
                  <span className="text-xs text-[oklch(0.5_0.01_75)]">on</span>
                  <span className="text-xs font-semibold text-primary-900">{log.table}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-[oklch(0.5_0.01_75)]">
                <Clock className="size-3" />
                {log.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
