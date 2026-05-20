import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = await verifyJWT(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0];

    const supabase = createServerClient();

    const { data: tasks } = await supabase
      .from("housekeeping_tasks")
      .select("*, room:rooms(*), assigned:profiles!assigned_to(*)")
      .eq("scheduled_date", date)
      .order("priority", { ascending: false });

    const byStatus: Record<string, number> = {};
    for (const task of tasks || []) {
      byStatus[task.status] = (byStatus[task.status] || 0) + 1;
    }

    const completed = tasks?.filter((t) => t.status === "Done" && t.started_at && t.completed_at) || [];
    const avgCompletionMinutes = completed.length
      ? completed.reduce((sum, t) => {
          const start = new Date(t.started_at).getTime();
          const end = new Date(t.completed_at).getTime();
          return sum + (end - start) / 60000;
        }, 0) / completed.length
      : 0;

    return NextResponse.json({
      data: {
        tasks,
        byStatus,
        avgCompletionMinutes: Math.round(avgCompletionMinutes),
        totalTasks: tasks?.length || 0,
      },
      status: 200,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
