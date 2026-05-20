import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const supabase = createServerClient();

    const { data: pending } = await supabase
      .from("reviews")
      .select("*")
      .eq("is_published", false)
      .order("created_at", { ascending: false });

    const { data: aggregated } = await supabase
      .from("reviews")
      .select("overall_rating, cleanliness_rating, service_rating, location_rating")
      .eq("is_published", true);

    const avg = (ratings: (number | null)[]) => {
      const valid = ratings.filter((r): r is number => r !== null);
      return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
    };

    return NextResponse.json({
      data: {
        pendingCount: pending?.length || 0,
        pendingReviews: pending,
        averages: {
          overall: avg(aggregated?.map((r) => r.overall_rating) || []),
          cleanliness: avg(aggregated?.map((r) => r.cleanliness_rating) || []),
          service: avg(aggregated?.map((r) => r.service_rating) || []),
          location: avg(aggregated?.map((r) => r.location_rating) || []),
        },
      },
      status: 200,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
