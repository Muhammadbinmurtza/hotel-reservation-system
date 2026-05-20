"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppShell } from "@/components/layout/app-shell";
import { useAuthStore } from "@/stores/auth-store";
import { CalendarCheck, Receipt, User, ArrowRight, CreditCard, Hotel, Sparkles, Building } from "lucide-react";
import Link from "next/link";

export default function GuestDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: reservations } = useQuery({ queryKey: ["guest-reservations"], queryFn: () => fetch("/api/reservations").then((r) => r.json()) });
  const { data: invoices } = useQuery({ queryKey: ["guest-invoices"], queryFn: () => fetch("/api/invoices").then((r) => r.json()) });

  const allRes = reservations?.data || [];
  const upcoming = allRes.filter((r: any) => ["Confirmed", "Pending"].includes(r.status)).slice(0, 3);
  const past = allRes.filter((r: any) => ["Checked Out", "Cancelled"].includes(r.status));
  const unpaidInvoices = invoices?.data?.filter((i: any) => ["Issued", "Partially Paid", "Overdue"].includes(i.status)) || [];
  const isNewUser = allRes.length === 0;

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 p-8 md:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,179,8,0.1)_0%,transparent_50%)]" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
          <div className="absolute -top-20 -right-20 w-64 h-64 border border-yellow-500/10 rounded-full" />
          <div className="relative z-10 flex items-center gap-6">
            <div className="size-20 rounded-[1.5rem] bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-2xl shadow-yellow-500/30 hidden md:flex">
              <span className="text-3xl font-black text-primary-900">{user?.fullName?.split(" ").map(n => n[0]).join("") || "U"}</span>
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-yellow-300 text-xs font-semibold mb-3">
                <Sparkles className="size-3" />
                Welcome to Hotel Grand
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">Good to see you, {user?.fullName?.split(" ")[0]}!</h1>
              <p className="text-white/40 mt-2 max-w-xl">
                {isNewUser
                  ? "Your account is ready. Start by booking your first stay with us."
                  : `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? "stay" : "stays"} and ${unpaidInvoices.length} unpaid ${unpaidInvoices.length === 1 ? "invoice" : "invoices"}.`
                }
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="relative p-7 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden shadow-2xl shadow-blue-600/30 group hover:shadow-blue-600/40 transition-all">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"><CalendarCheck className="size-6" /></div>
                <span className="text-5xl font-black">{upcoming.length}</span>
              </div>
              <p className="text-lg font-bold">Upcoming Stays</p>
              <p className="text-sm text-white/50">Confirmed & pending reservations</p>
            </div>
          </div>
          <div className="relative p-7 rounded-3xl bg-gradient-to-br from-rose-500 to-red-600 text-white overflow-hidden shadow-2xl shadow-rose-500/30 group hover:shadow-rose-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"><Receipt className="size-6" /></div>
                <span className="text-5xl font-black">{unpaidInvoices.length}</span>
              </div>
              <p className="text-lg font-bold">Unpaid Invoices</p>
              <p className="text-sm text-white/50">Pending & overdue payments</p>
            </div>
          </div>
          <div className="relative p-7 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden shadow-2xl shadow-emerald-500/30 group hover:shadow-emerald-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full group-hover:scale-110 transition-transform" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <div className="size-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"><Building className="size-6" /></div>
                <span className="text-5xl font-black">{past.length}</span>
              </div>
              <p className="text-lg font-bold">Past Stays</p>
              <p className="text-sm text-white/50">Completed reservations</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold text-primary-900">Upcoming Reservations</CardTitle>
                {!isNewUser && (
                  <Link href="/guest/reservations" className="text-sm text-yellow-500 hover:text-yellow-600 font-bold flex items-center gap-1 transition-colors">
                    View All <ArrowRight className="size-3" />
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isNewUser ? (
                <div className="text-center py-10">
                  <div className="size-24 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <Hotel className="size-10 text-primary-900" />
                  </div>
                  <p className="text-xl font-bold text-primary-900">No reservations yet</p>
                  <p className="text-sm text-[oklch(0.5_0.01_75)] mt-2 max-w-xs mx-auto">Your journey begins here. Book your first stay at Hotel Grand and experience luxury like never before.</p>
                  <Link
                    href="/rooms"
                    className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-6 py-3 rounded-2xl font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-xl shadow-yellow-500/25"
                  >
                    <CalendarCheck className="size-4" />
                    Book Your First Stay
                  </Link>
                </div>
              ) : upcoming.length === 0 ? (
                <div className="text-center py-10 text-[oklch(0.5_0.01_75)]">
                  <CalendarCheck className="size-16 mx-auto mb-4 opacity-30" />
                  <p className="font-bold text-primary-900">No upcoming reservations</p>
                  <Link href="/rooms" className="text-yellow-500 font-bold hover:text-yellow-600 mt-2 inline-block transition-colors">Book a room</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.map((res: any) => (
                    <div key={res.id} className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[oklch(0.98_0.005_75)] to-white border border-[oklch(0.93_0.005_75)] hover:border-yellow-400/30 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 text-xs font-bold">
                          {res.reservation_code?.slice(-4)}
                        </div>
                        <div>
                          <p className="font-bold text-primary-900 text-sm">{res.reservation_code}</p>
                          <p className="text-xs text-[oklch(0.5_0.01_75)] mt-0.5">{res.check_in_date} → {res.check_out_date}</p>
                        </div>
                      </div>
                      <Badge className={`capitalize px-3 py-1.5 rounded-xl text-xs font-bold ${
                        res.status === "Confirmed" ? "bg-emerald-100 text-emerald-700" : "bg-yellow-100 text-yellow-700"
                      }`}>{res.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Quick Actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Link href="/rooms" className="flex items-center gap-4 p-4 rounded-2xl border border-[oklch(0.93_0.005_75)] hover:border-yellow-400/30 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all group">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg group-hover:shadow-blue-600/30 transition-all">
                  <CalendarCheck className="size-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-primary-900">Book a Room</p>
                  <p className="text-xs text-[oklch(0.5_0.01_75)]">Browse available rooms and make a reservation</p>
                </div>
                <ArrowRight className="size-4 text-[oklch(0.5_0.01_75)] group-hover:text-yellow-500 group-hover:translate-x-1 transition-all" />
              </Link>
              <Link href="/guest/billing" className="flex items-center gap-4 p-4 rounded-2xl border border-[oklch(0.93_0.005_75)] hover:border-yellow-400/30 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all group">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg group-hover:shadow-rose-500/30 transition-all">
                  <CreditCard className="size-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-primary-900">View Billing</p>
                  <p className="text-xs text-[oklch(0.5_0.01_75)]">Check invoices and make payments</p>
                </div>
                <ArrowRight className="size-4 text-[oklch(0.5_0.01_75)] group-hover:text-yellow-500 group-hover:translate-x-1 transition-all" />
              </Link>
              <Link href="/guest/profile" className="flex items-center gap-4 p-4 rounded-2xl border border-[oklch(0.93_0.005_75)] hover:border-yellow-400/30 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-white transition-all group">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/30 transition-all">
                  <User className="size-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-primary-900">My Profile</p>
                  <p className="text-xs text-[oklch(0.5_0.01_75)]">Manage your personal information and settings</p>
                </div>
                <ArrowRight className="size-4 text-[oklch(0.5_0.01_75)] group-hover:text-yellow-500 group-hover:translate-x-1 transition-all" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
