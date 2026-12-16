import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "moderation.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [reports, inquiries] = await Promise.all([
      query(
        `SELECT r.*, r.created_at::text,
                mp.full_name AS reported_name, mp.profile_code AS reported_code, mp.user_id AS reported_user_id,
                u.email AS reporter_email
         FROM reports r
         JOIN member_profiles mp ON mp.id = r.reported_profile_id
         JOIN users u ON u.id = r.reporter_user_id
         ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.created_at DESC`
      ),
      query("SELECT *, created_at::text FROM contact_inquiries ORDER BY created_at DESC LIMIT 50"),
    ]);

    return NextResponse.json({ reports: reports.rows, inquiries: inquiries.rows });
  } catch (err) {
    console.error("GET moderation error:", err);
    return NextResponse.json({ error: "Failed to load moderation queue" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "moderation.write")) {
      return NextResponse.json({ error: "Forbidden: Moderator or Super Admin required" }, { status: 403 });
    }

    const body = await req.json();
    if (body.inquiryId) {
      await query("UPDATE contact_inquiries SET status = $1, assigned_to = $2 WHERE id = $3", [
        body.status ?? "resolved",
        admin.id,
        body.inquiryId,
      ]);
      return NextResponse.json({ success: true });
    }

    const reportId = String(body.reportId ?? "");
    const status = body.status as "under_review" | "resolved" | "dismissed";
    const resolutionNotes = body.resolutionNotes ? sanitizeText(String(body.resolutionNotes), 500) : null;
    const suspendAccount = Boolean(body.suspendAccount);

    const rep = await queryOne<{ id: string; reported_profile_id: string }>(
      "SELECT id, reported_profile_id FROM reports WHERE id = $1",
      [reportId]
    );
    if (!rep) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    await query(
      `UPDATE reports
       SET status = $1, assigned_admin_id = $2, resolution_notes = $3, resolved_at = NOW(), updated_at = NOW()
       WHERE id = $4`,
      [status, admin.id, resolutionNotes, rep.id]
    );

    if (suspendAccount) {
      const mp = await queryOne<{ user_id: string }>("SELECT user_id FROM member_profiles WHERE id = $1", [
        rep.reported_profile_id,
      ]);
      if (mp) {
        await query("UPDATE users SET account_status = 'suspended', updated_at = NOW() WHERE id = $1", [
          mp.user_id,
        ]);
        await query("UPDATE member_profiles SET profile_visibility = 'hidden' WHERE id = $1", [
          rep.reported_profile_id,
        ]);
      }
    }

    await logAuditEvent({
      actorUserId: admin.id,
      actorRole: admin.role,
      action: "MODERATION_REPORT_UPDATED",
      targetType: "report",
      targetId: rep.id,
      details: { status, suspendAccount, resolutionNotes },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH moderation error:", err);
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 });
  }
}
