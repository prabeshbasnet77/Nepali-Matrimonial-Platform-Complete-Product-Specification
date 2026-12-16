import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { generateId } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !hasAdminPermission(user.role, "users.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
    const params: unknown[] = [];
    let where = "u.role = 'member'";
    if (q) {
      where += " AND (u.email ILIKE $1 OR u.phone ILIKE $1 OR mp.full_name ILIKE $1 OR mp.profile_code ILIKE $1)";
      params.push(`%${q}%`);
    }

    const res = await query(
      `SELECT u.id, u.email, u.phone, u.account_status, u.email_verified, u.phone_verified, u.created_at::text,
              mp.id AS profile_id, mp.profile_code, mp.full_name, mp.gender, mp.province, mp.city,
              mp.verification_status, mp.is_featured,
              (SELECT pl.code FROM subscriptions s JOIN membership_plans pl ON pl.id = s.plan_id WHERE s.user_id = u.id AND s.status = 'active' AND s.expires_at > NOW() ORDER BY s.expires_at DESC LIMIT 1) AS plan_code
       FROM users u
       LEFT JOIN member_profiles mp ON mp.user_id = u.id
       WHERE ${where}
       ORDER BY u.created_at DESC
       LIMIT 100`,
      params
    );

    return NextResponse.json({ users: res.rows });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "users.write")) {
      return NextResponse.json({ error: "Forbidden: insufficient role permission" }, { status: 403 });
    }

    const body = await req.json();
    const userId = String(body.userId ?? "");
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    if (body.accountStatus) {
      if (body.accountStatus === "deleted" && !hasAdminPermission(admin.role, "users.delete")) {
        return NextResponse.json({ error: "Only Super Admin can delete accounts." }, { status: 403 });
      }
      await query("UPDATE users SET account_status = $1, updated_at = NOW() WHERE id = $2", [
        body.accountStatus,
        userId,
      ]);
      if (body.accountStatus !== "active") {
        await query("UPDATE member_profiles SET profile_visibility = 'hidden' WHERE user_id = $1", [userId]);
      }
    }

    if (typeof body.isFeatured === "boolean") {
      await query("UPDATE member_profiles SET is_featured = $1, updated_at = NOW() WHERE user_id = $2", [
        body.isFeatured,
        userId,
      ]);
    }

    if (body.planCode) {
      const plan = await queryOne<{ id: string; duration_days: number }>(
        "SELECT id, duration_days FROM membership_plans WHERE code = $1",
        [body.planCode]
      );
      if (plan) {
        await query("UPDATE subscriptions SET status = 'expired' WHERE user_id = $1 AND status = 'active'", [userId]);
        await query(
          `INSERT INTO subscriptions (id, user_id, plan_id, status, starts_at, expires_at)
           VALUES ($1,$2,$3,'active',NOW(), NOW() + ($4 || ' days')::INTERVAL)`,
          [generateId("sub"), userId, plan.id, String(plan.duration_days)]
        );
      }
    }

    await logAuditEvent({
      actorUserId: admin.id,
      actorRole: admin.role,
      action: "ADMIN_USER_UPDATED",
      targetType: "user",
      targetId: userId,
      details: body,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/admin/users error:", err);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
