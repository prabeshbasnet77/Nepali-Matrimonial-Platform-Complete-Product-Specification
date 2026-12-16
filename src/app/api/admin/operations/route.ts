import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { generateId, hashPassword, sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "overview.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [admins, logs, settings, provinceAnalytics] = await Promise.all([
      hasAdminPermission(admin.role, "roles.manage")
        ? query(
            `SELECT au.*, u.email, u.account_status
             FROM admin_users au JOIN users u ON u.id = au.user_id ORDER BY au.created_at ASC`
          )
        : Promise.resolve({ rows: [] }),
      hasAdminPermission(admin.role, "audit.read")
        ? query(
            `SELECT al.*, al.created_at::text, u.email AS actor_email
             FROM audit_logs al LEFT JOIN users u ON u.id = al.actor_user_id
             ORDER BY al.created_at DESC LIMIT 80`
          )
        : Promise.resolve({ rows: [] }),
      query("SELECT * FROM platform_settings ORDER BY key ASC"),
      query<{ province: string; cnt: string }>(
        "SELECT province, COUNT(*)::text AS cnt FROM member_profiles WHERE is_draft = FALSE GROUP BY province ORDER BY COUNT(*) DESC"
      ),
    ]);

    return NextResponse.json({
      adminUsers: admins.rows,
      auditLogs: logs.rows,
      settings: settings.rows,
      provinceAnalytics: provinceAnalytics.rows.map((r) => ({ province: r.province, count: Number(r.cnt) })),
    });
  } catch (err) {
    console.error("GET admin operations error:", err);
    return NextResponse.json({ error: "Failed to load operations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    if (body.action === "broadcast_notification") {
      if (!hasAdminPermission(admin.role, "notifications.broadcast")) {
        return NextResponse.json({ error: "Only Super Admin can broadcast notifications." }, { status: 403 });
      }
      const members = await query<{ id: string }>(
        "SELECT id FROM users WHERE role = 'member' AND account_status = 'active'"
      );
      for (const m of members.rows) {
        await query(
          `INSERT INTO notifications (id, user_id, type, title, body, link_url)
           VALUES ($1,$2,'system',$3,$4,'/dashboard')`,
          [generateId("not"), m.id, sanitizeText(body.title, 150), sanitizeText(body.body, 500)]
        );
      }
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "NOTIFICATION_BROADCAST",
        targetType: "users",
        details: { count: members.rows.length, title: body.title },
      });
      return NextResponse.json({ success: true, sentCount: members.rows.length });
    }

    if (body.action === "create_admin") {
      if (!hasAdminPermission(admin.role, "roles.manage")) {
        return NextResponse.json({ error: "Only Super Admin can manage admin roles." }, { status: 403 });
      }
      const email = String(body.email ?? "").trim().toLowerCase();
      const exists = await queryOne("SELECT id FROM users WHERE LOWER(email) = $1", [email]);
      if (exists) return NextResponse.json({ error: "Email already exists." }, { status: 409 });

      const userId = generateId("usr");
      const role = body.adminRole as "super_admin" | "moderator" | "support";
      await query(
        `INSERT INTO users (id, email, password_hash, role, account_status, email_verified, phone_verified)
         VALUES ($1,$2,$3,$4,'active',TRUE,TRUE)`,
        [userId, email, hashPassword(String(body.password || "Admin@1234")), role]
      );
      await query(
        "INSERT INTO admin_users (id, user_id, admin_role, department) VALUES ($1,$2,$3,$4)",
        [generateId("adm"), userId, role, sanitizeText(body.department || "Operations", 80)]
      );
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "ADMIN_CREATED",
        targetType: "admin_user",
        targetId: userId,
        details: { email, role },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported operation" }, { status: 400 });
  } catch (err) {
    console.error("POST admin operations error:", err);
    return NextResponse.json({ error: "Operation failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "settings.manage")) {
      return NextResponse.json({ error: "Only Super Admin can update platform settings." }, { status: 403 });
    }

    const body = await req.json();
    if (body.key) {
      await query(
        `UPDATE platform_settings SET value = $1, updated_by = $2, updated_at = NOW() WHERE key = $3`,
        [sanitizeText(String(body.value ?? ""), 1000), admin.id, body.key]
      );
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "PLATFORM_SETTING_UPDATED",
        targetType: "platform_setting",
        targetId: body.key,
      });
    }
    if (body.adminUserId && body.adminRole) {
      await query("UPDATE admin_users SET admin_role = $1, updated_at = NOW() WHERE user_id = $2", [
        body.adminRole,
        body.adminUserId,
      ]);
      await query("UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2", [
        body.adminRole,
        body.adminUserId,
      ]);
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "ADMIN_ROLE_CHANGED",
        targetType: "user",
        targetId: body.adminUserId,
        details: { newRole: body.adminRole },
      });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH admin operations error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
