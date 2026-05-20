import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/supabaseServer";
import { verifyJWT } from "@/lib/auth/middleware";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await verifyJWT(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const supabase = createServerClient();

    const { data: task } = await supabase
      .from("housekeeping_tasks")
      .select("assigned_to")
      .eq("id", params.id)
      .single();

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (user.role === "housekeeping" && task.assigned_to !== user.sub) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (body.status === "In Progress") {
      body.started_at = new Date().toISOString();
    } else if (body.status === "Done") {
      body.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("housekeeping_tasks")
      .update(body)
      .eq("id", params.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data, status: 200 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
