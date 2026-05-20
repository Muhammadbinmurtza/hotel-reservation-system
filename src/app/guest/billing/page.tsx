"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";

import { Skeleton } from "@/components/ui/skeleton";
import { Receipt, Download } from "lucide-react";

const statusStyles: Record<string, string> = {
  Draft: "bg-gray-100 text-gray-700",
  Issued: "bg-blue-100 text-blue-700",
  "Partially Paid": "bg-yellow-100 text-yellow-700",
  Paid: "bg-emerald-100 text-emerald-700",
  Overdue: "bg-red-100 text-red-700",
  Void: "bg-gray-100 text-gray-700",
};

export default function GuestBilling() {
  const { data, isLoading } = useQuery({
    queryKey: ["guest-invoices"],
    queryFn: () => fetch("/api/invoices").then((r) => r.json()),
  });

  const invoices = data?.data || [];

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Billing</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">My Invoices</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">View and manage your billing history.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-24">
            <div className="size-20 rounded-3xl bg-white mx-auto flex items-center justify-center shadow-xl mb-6">
              <Receipt className="size-10 text-[oklch(0.7_0.01_75)]" />
            </div>
            <p className="text-xl font-bold text-primary-900">No invoices yet</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Your invoices will appear here once you make a reservation.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invoices.map((inv: any) => (
              <div key={inv.id} className="bg-white rounded-3xl border border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden hover:border-yellow-400/30 transition-all">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-lg font-bold text-primary-900">{inv.invoice_number}</p>
                      <p className="text-xs text-[oklch(0.5_0.01_75)] mt-1">{inv.reservation?.reservation_code} · {inv.issue_date?.split("T")[0]}</p>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${statusStyles[inv.status] || "bg-gray-100 text-gray-700"}`}>{inv.status}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-[oklch(0.5_0.01_75)]">Room Charges</p>
                      <p className="text-lg font-bold text-primary-900">PKR {inv.room_charges?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[oklch(0.5_0.01_75)]">Tax</p>
                      <p className="text-lg font-bold text-primary-900">PKR {inv.tax_amount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[oklch(0.5_0.01_75)]">Paid</p>
                      <p className="text-lg font-bold text-emerald-600">PKR {inv.paid_amount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[oklch(0.5_0.01_75)]">Balance</p>
                      <p className={`text-lg font-bold ${inv.balance_due > 0 ? "text-red-600" : "text-emerald-600"}`}>
                        PKR {inv.balance_due?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-[oklch(0.93_0.005_75)]">
                    <div>
                      <span className="text-2xl font-black text-primary-900">PKR {inv.total_amount?.toLocaleString()}</span>
                      <span className="text-sm text-[oklch(0.5_0.01_75)] ml-2">total</span>
                    </div>
                    <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-900 text-white text-sm font-bold hover:bg-primary-800 transition-all shadow-md">
                      <Download className="size-4" />
                      Invoice PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
