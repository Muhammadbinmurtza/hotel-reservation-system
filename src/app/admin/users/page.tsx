"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Users, UserCog, UserCheck, UserX } from "lucide-react";

export default function AdminUsers() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-users"], queryFn: () => fetch("/api/admin/users").then((r) => r.json()) });
  const users = data?.data || [];

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Management</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Users</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage staff and guest accounts.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <Users className="size-8 opacity-60" /><div><p className="text-2xl font-black">{users.length}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white flex items-center gap-4 shadow-xl">
            <UserCog className="size-8 opacity-60" /><div><p className="text-2xl font-black">{users.filter((u: any) => ["admin", "receptionist", "housekeeping"].includes(u.role)).length}</p><p className="text-sm text-white/60">Staff</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <UserCheck className="size-8 opacity-60" /><div><p className="text-2xl font-black">{users.filter((u: any) => u.is_active).length}</p><p className="text-sm text-white/60">Active</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center gap-4 shadow-xl">
            <UserX className="size-8 opacity-60" /><div><p className="text-2xl font-black">{users.filter((u: any) => !u.is_active).length}</p><p className="text-sm text-white/60">Inactive</p></div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-[oklch(0.95_0.005_75)] animate-pulse" />)}</div>
        ) : users.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-5"><Users className="size-8 text-primary-900" /></div>
            <p className="text-xl font-bold text-primary-900">No users found</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            {users.map((u: any, i: number) => (
              <div key={u.id} className={`flex items-center gap-4 p-4 ${i < users.length - 1 ? "border-b border-[oklch(0.93_0.005_75)]" : ""} hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all`}>
                <div className="size-11 rounded-xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 font-bold text-sm shadow-md">
                  {u.full_name?.split(" ").map((n: string) => n[0]).join("") || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-primary-900 truncate">{u.full_name}</p>
                  <p className="text-xs text-[oklch(0.5_0.01_75)] truncate">{u.email}</p>
                </div>
                <div className="hidden sm:block text-sm text-[oklch(0.5_0.01_75)]">{u.phone || "—"}</div>
                <Badge className="capitalize">{u.role}</Badge>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${u.is_active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{u.is_active ? "Active" : "Inactive"}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
