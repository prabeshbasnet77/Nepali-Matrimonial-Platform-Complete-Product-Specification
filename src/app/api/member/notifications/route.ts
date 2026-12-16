import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const res = await query(
      "SELECT *, created_at::text FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 40",
      [user.id]
    );
    return NextResponse.json({ notifications: res.rows });
  } catch (err) {
    console.error("GET notifications error:", err);
    return NextResponse.json({ error: "Failed to load notifications" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    if (body.id) {
      await query("UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2", [
        body.id,
        user.id,
      ]);
    } else {
      await query("UPDATE notifications SET is_read = TRUE WHERE user_id = $1", [user.id]);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH notifications error:", err);
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
  }
}
