"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ThumbsUp, MessageCircle } from "lucide-react";

export default function AdminReviews() {
  const { data } = useQuery({ queryKey: ["admin-reviews"], queryFn: () => fetch("/api/reports/reviews").then((r) => r.json()) });
  const reviews = data?.data || [];
  const avgRating = reviews.length ? (reviews.reduce((s: number, r: any) => s + r.overall_rating, 0) / reviews.length).toFixed(1) : "0.0";

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Feedback</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Reviews</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage guest reviews and ratings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 text-white flex items-center gap-4 shadow-xl">
            <Star className="size-8 opacity-60" /><div><p className="text-2xl font-black">{avgRating}</p><p className="text-sm text-white/60">Avg Rating</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center gap-4 shadow-xl">
            <MessageCircle className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reviews.length}</p><p className="text-sm text-white/60">Total Reviews</p></div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center gap-4 shadow-xl">
            <ThumbsUp className="size-8 opacity-60" /><div><p className="text-2xl font-black">{reviews.filter((r: any) => r.is_published).length}</p><p className="text-sm text-white/60">Published</p></div>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border shadow-xl">
            <div className="size-20 rounded-[2rem] bg-gradient-to-br from-yellow-200 to-yellow-400 flex items-center justify-center mx-auto mb-5"><Star className="size-8 text-primary-900" /></div>
            <p className="text-xl font-bold text-primary-900">No reviews yet</p>
            <p className="text-[oklch(0.5_0.01_75)] mt-2">Guest reviews will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {reviews.map((r: any) => (
              <Card key={r.id} className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden hover:border-yellow-400/30 transition-all">
                <div className="h-1.5 bg-gradient-to-r from-yellow-300 to-yellow-500" />
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center text-yellow-400 font-bold text-sm shadow-md">
                      {r.guest?.full_name?.split(" ").map((n: string) => n[0]).join("") || "G"}
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold text-primary-900">{r.guest?.full_name}</CardTitle>
                      <div className="flex gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-3.5 ${i < (r.overall_rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-[oklch(0.88_0.005_75)]"}`} />)}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[oklch(0.45_0.01_75)] leading-relaxed italic">&ldquo;{r.comment}&rdquo;</p>
                  <Badge className={`mt-3 ${r.is_published ? "bg-emerald-100 text-emerald-700" : "bg-yellow-100 text-yellow-700"}`}>{r.is_published ? "Published" : "Pending"}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
