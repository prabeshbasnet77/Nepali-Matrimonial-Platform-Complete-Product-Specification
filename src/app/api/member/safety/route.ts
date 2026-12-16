import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

    const body = await req.json();
    if (body.action === "block") {
      const targetUserId = String(body.targetUserId ?? "");
      if (!targetUserId || targetUserId === user.id) {
        return NextResponse.json({ error: "Invalid member." }, { status: 400 });
      }
      await query(
        `INSERT INTO blocked_users (id, blocker_user_id, blocked_user_id, reason)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (blocker_user_id, blocked_user_id) DO NOTHING`,
        [generateId("blk"), user.id, targetUserId, body.reason ? sanitizeText(body.reason, 200) : null]
      );
      return NextResponse.json({ success: true });
    }

    if (body.action === "unblock") {
      const targetUserId = String(body.targetUserId ?? "");
      await query("DELETE FROM blocked_users WHERE blocker_user_id = $1 AND blocked_user_id = $2", [
        user.id,
        targetUserId,
      ]);
      return NextResponse.json({ success: true });
    }

    if (body.action === "report") {
      const targetProfileId = String(body.targetProfileId ?? "");
      const reason = sanitizeText(String(body.reason ?? ""), 200);
      if (!targetProfileId || !reason) {
        return NextResponse.json({ error: "Profile and reason are required." }, { status: 400 });
      }
      const target = await queryOne<{ id: string }>("SELECT id FROM member_profiles WHERE id = $1", [
        targetProfileId,
      ]);
      if (!target) return NextResponse.json({ error: "Profile not found." }, { status: 404 });

      await query(
        `INSERT INTO reports (id, reporter_user_id, reported_profile_id, reason, details, status)
         VALUES ($1,$2,$3,$4,$5,'open')`,
        [
          generateId("rep"),
          user.id,
          targetProfileId,
          reason,
          body.details ? sanitizeText(body.details, 1000) : null,
        ]
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported safety action." }, { status: 400 });
  } catch (err) {
    console.error("Safety action error:", err);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
