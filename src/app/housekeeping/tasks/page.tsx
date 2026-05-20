"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { ClipboardList, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

const priorityColors: Record<string, string> = {
  Low: "bg-gray-100 text-gray-700", Normal: "bg-blue-100 text-blue-700",
  High: "bg-yellow-100 text-yellow-700", Urgent: "bg-red-100 text-red-700",
};
const statusColors: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-700", "In Progress": "bg-blue-100 text-blue-700",
  Done: "bg-emerald-100 text-emerald-700", Skipped: "bg-gray-100 text-gray-700",
};

export default function HousekeepingTasks() {
  const { data } = useQuery({ queryKey: ["hk-tasks"], queryFn: () => fetch("/api/housekeeping/tasks").then((r) => r.json()) });
  const tasks = data?.data || [];
  const pending = tasks.filter((t: any) => t.status === "Pending");
  const inProgress = tasks.filter((t: any) => t.status === "In Progress");

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Operations</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Tasks</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage housekeeping tasks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <ClipboardList className="size-8 opacity-60" /><div><p className="text-2xl font-black">{tasks.length}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 text-white flex items-center gap-4 shadow-xl">
            <Clock className="size-8 opacity-60" /><div><p className="text-2xl font-black">{pending.length}</p><p className="text-sm text-white/60">Pending</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center gap-4 shadow-xl">
            <AlertTriangle className="size-8 opacity-60" /><div><p className="text-2xl font-black">{inProgress.length}</p><p className="text-sm text-white/60">In Progress</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <CheckCircle2 className="size-8 opacity-60" /><div><p className="text-2xl font-black">{tasks.filter((t: any) => t.status === "Done").length}</p><p className="text-sm text-white/60">Done</p></div>
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-emerald-200 to-emerald-400 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="size-8 text-primary-900" />
            </div>
            <p className="text-xl font-bold text-primary-900">All caught up!</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">No pending tasks assigned to you.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {tasks.map((t: any) => (
              <div key={t.id} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl p-5 flex items-center justify-between hover:border-yellow-400/30 hover:shadow-2xl transition-all group">
                <div className="flex items-center gap-4">
                  <div className={`size-11 rounded-2xl flex items-center justify-center shadow-md ${
                    t.status === "Done" ? "bg-gradient-to-br from-emerald-400 to-emerald-500" :
                    t.status === "In Progress" ? "bg-gradient-to-br from-blue-400 to-blue-500" :
                    "bg-gradient-to-br from-yellow-400 to-yellow-500"
                  }`}>
                    {t.status === "Done" ? <CheckCircle2 className="size-5 text-white" /> :
                     t.status === "In Progress" ? <AlertTriangle className="size-5 text-white" /> :
                     <Clock className="size-5 text-white" />}
                  </div>
                  <div>
                    <p className="font-bold text-primary-900 text-lg">{t.task_type}</p>
                    <p className="text-xs text-[oklch(0.5_0.01_75)] mt-0.5">Room {t.room?.room_number} · {t.scheduled_date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${priorityColors[t.priority] || "bg-gray-100"}`}>{t.priority}</span>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${statusColors[t.status] || "bg-gray-100"}`}>{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
