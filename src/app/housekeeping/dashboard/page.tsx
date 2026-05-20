"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/layout/app-shell";
import { useAuthStore } from "@/stores/auth-store";
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from "lucide-react";

const TASK_TYPES = ["Daily Clean", "Deep Clean", "Checkout Clean", "Inspection", "Maintenance"];
const TASK_GRADS = ["from-blue-400 to-blue-500", "from-purple-400 to-purple-500", "from-orange-400 to-orange-500", "from-emerald-400 to-emerald-500", "from-red-400 to-red-500"];

export default function HousekeepingDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data } = useQuery({ queryKey: ["hk-tasks"], queryFn: () => fetch("/api/housekeeping/tasks").then((r) => r.json()) });
  const tasks = data?.data || [];
  const pending = tasks.filter((t: any) => t.status === "Pending");
  const inProgress = tasks.filter((t: any) => t.status === "In Progress");
  const done = tasks.filter((t: any) => t.status === "Done");

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Dashboard</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Housekeeping Dashboard</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Welcome back, {user?.fullName?.split(" ")[0]}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            { label: "Pending Tasks", value: pending.length, gradient: "from-yellow-500 to-orange-600", icon: <Clock className="size-6" /> },
            { label: "In Progress", value: inProgress.length, gradient: "from-blue-600 to-indigo-700", icon: <AlertCircle className="size-6" /> },
            { label: "Completed", value: done.length, gradient: "from-emerald-500 to-teal-600", icon: <CheckCircle2 className="size-6" /> },
            { label: "Total Tasks", value: tasks.length, gradient: "from-purple-600 to-fuchsia-700", icon: <ClipboardList className="size-6" /> },
          ].map((s) => (
            <div key={s.label} className={`relative p-7 rounded-3xl bg-gradient-to-br ${s.gradient} text-white overflow-hidden shadow-2xl`}>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full" />
              <div className="relative flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">{s.icon}</div>
                <span className="text-5xl font-black">{s.value}</span>
              </div>
              <p className="text-lg font-bold">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-400 to-orange-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Pending Tasks</CardTitle></CardHeader>
            <CardContent>
              {pending.length === 0 ? (
                <div className="text-center py-12"><CheckCircle2 className="size-16 mx-auto mb-4 text-emerald-400" /><p className="font-bold text-primary-900">All caught up!</p></div>
              ) : (
                <div className="space-y-3">
                  {pending.slice(0, 5).map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-yellow-50 to-white border border-yellow-100">
                      <div><p className="font-bold text-primary-900">{t.task_type}</p><p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">Room {t.room?.room_number} · {t.scheduled_date}</p></div>
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${t.priority === "High" || t.priority === "Urgent" ? "bg-red-100 text-red-700" : t.priority === "Normal" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}>{t.priority}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-purple-400 to-fuchsia-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Task Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-5">
                {TASK_TYPES.map((type, i) => {
                  const count = tasks.filter((t: any) => t.task_type === type).length;
                  const maxCount = Math.max(tasks.length, 1);
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-primary-900">{type}</span>
                        <span className="text-sm font-bold text-primary-900">{count}</span>
                      </div>
                      <div className="h-3 rounded-full bg-[oklch(0.95_0.005_75)] overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${TASK_GRADS[i]}`} style={{ width: `${Math.round((count / maxCount) * 100)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
