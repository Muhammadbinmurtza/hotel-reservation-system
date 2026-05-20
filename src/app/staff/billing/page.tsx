"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Receipt, DollarSign, CheckCircle2, AlertCircle } from "lucide-react";

const statusStyles: Record<string, string> = {
  Draft: "bg-gray-100 text-gray-700", Issued: "bg-blue-100 text-blue-700",
  "Partially Paid": "bg-yellow-100 text-yellow-700", Paid: "bg-emerald-100 text-emerald-700",
  Overdue: "bg-red-100 text-red-700", Void: "bg-gray-100 text-gray-700",
};

export default function StaffBilling() {
  const { data, isLoading } = useQuery({ queryKey: ["staff-invoices"], queryFn: () => fetch("/api/invoices").then((r) => r.json()) });
  const invoices = data?.data || [];
  const totalRevenue = invoices.reduce((s: number, i: any) => s + (i.total_amount || 0), 0);
  const totalPaid = invoices.reduce((s: number, i: any) => s + (i.paid_amount || 0), 0);

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Finance</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Billing</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View and manage guest invoices.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <Receipt className="size-8 opacity-60" /><div><p className="text-2xl font-black">{invoices.length}</p><p className="text-sm text-white/60">Invoices</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <DollarSign className="size-8 opacity-60" /><div><p className="text-2xl font-black">PKR {totalRevenue.toLocaleString()}</p><p className="text-sm text-white/60">Total</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center gap-4 shadow-xl">
            <CheckCircle2 className="size-8 opacity-60" /><div><p className="text-2xl font-black">PKR {totalPaid.toLocaleString()}</p><p className="text-sm text-white/60">Collected</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white flex items-center gap-4 shadow-xl">
            <AlertCircle className="size-8 opacity-60" /><div><p className="text-2xl font-black">{invoices.filter((i: any) => i.status === "Overdue" || i.status === "Partially Paid").length}</p><p className="text-sm text-white/60">Pending</p></div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-[oklch(0.95_0.005_75)] animate-pulse" />)}</div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-5"><Receipt className="size-8 text-primary-900" /></div>
            <p className="text-xl font-bold text-primary-900">No invoices</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invoices.map((inv: any) => (
              <div key={inv.id} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl p-5 hover:border-yellow-400/30 hover:shadow-2xl transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary-900 flex items-center justify-center text-yellow-400 font-bold text-xs">{inv.invoice_number?.slice(-4)}</div>
                    <div><p className="font-bold text-primary-900">{inv.invoice_number}</p><p className="text-xs text-[oklch(0.5_0.01_75)]">{inv.guest?.full_name}</p></div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${statusStyles[inv.status] || "bg-gray-100"}`}>{inv.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div><span className="text-[oklch(0.5_0.01_75)]">Amount</span><p className="font-bold text-primary-900">PKR {inv.total_amount?.toLocaleString()}</p></div>
                  <div><span className="text-[oklch(0.5_0.01_75)]">Paid</span><p className="font-bold text-emerald-600">PKR {inv.paid_amount?.toLocaleString()}</p></div>
                  <div><span className="text-[oklch(0.5_0.01_75)]">Balance</span><p className={`font-bold ${inv.balance_due > 0 ? "text-red-600" : "text-emerald-600"}`}>PKR {inv.balance_due?.toLocaleString()}</p></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
