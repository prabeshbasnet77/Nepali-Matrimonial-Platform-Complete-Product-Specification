import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "verifications.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const res = await query(
      `SELECT pv.*, pv.created_at::text, pv.reviewed_at::text,
              mp.full_name, mp.profile_code, mp.city, mp.province, mp.user_id,
              u.email AS reviewer_email
       FROM profile_verifications pv
       JOIN member_profiles mp ON mp.id = pv.profile_id
       LEFT JOIN users u ON u.id = pv.reviewer_id
       ORDER BY CASE WHEN pv.status = 'pending' THEN 0 ELSE 1 END, pv.created_at DESC`
    );

    return NextResponse.json({ verifications: res.rows });
  } catch (err) {
    console.error("GET verifications error:", err);
    return NextResponse.json({ error: "Failed to load verifications" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "verifications.write")) {
      return NextResponse.json({ error: "Forbidden: Moderator or Super Admin required" }, { status: 403 });
    }

    const body = await req.json();
    const verificationId = String(body.verificationId ?? "");
    const decision = body.decision as "approved" | "rejected" | "needs_more_info";
    const notes = body.notes ? sanitizeText(String(body.notes), 500) : null;

    const ver = await queryOne<{ id: string; profile_id: string }>(
      "SELECT id, profile_id FROM profile_verifications WHERE id = $1",
      [verificationId]
    );
    if (!ver) return NextResponse.json({ error: "Verification request not found" }, { status: 404 });

    await query(
      `UPDATE profile_verifications
       SET status = $1, reviewer_id = $2, reviewer_notes = $3, reviewed_at = NOW(), updated_at = NOW()
       WHERE id = $4`,
      [decision, admin.id, notes, ver.id]
    );

    const profileStatus = decision === "approved" ? "verified" : decision;
    await query("UPDATE member_profiles SET verification_status = $1, updated_at = NOW() WHERE id = $2", [
      profileStatus,
      ver.profile_id,
    ]);

    const prof = await queryOne<{ user_id: string }>("SELECT user_id FROM member_profiles WHERE id = $1", [
      ver.profile_id,
    ]);
    if (prof) {
      await query(
        `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
         VALUES ($1,$2,'verification_update','Verification Update','प्रमाणीकरण अपडेट',$3,$4,'/dashboard/profile')`,
        [
          generateId("not"),
          prof.user_id,
          `Your ID verification status is now: ${profileStatus.replace("_", " ")}. ${notes ?? ""}`,
          `तपाईंको परिचयपत्र प्रमाणीकरण अवस्था: ${profileStatus}`,
        ]
      );
    }

    await logAuditEvent({
      actorUserId: admin.id,
      actorRole: admin.role,
      action: `VERIFICATION_${decision.toUpperCase()}`,
      targetType: "profile_verification",
      targetId: ver.id,
      details: { profileId: ver.profile_id, notes },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH verifications error:", err);
    return NextResponse.json({ error: "Failed to update verification" }, { status: 500 });
  }
}
