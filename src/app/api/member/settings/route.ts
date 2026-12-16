import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/security";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [privacy, blocked, subs, payments] = await Promise.all([
      queryOne<{
        profile_visibility: string;
        photo_visibility: string;
        contact_visibility: string;
      }>(
        "SELECT profile_visibility, photo_visibility, contact_visibility FROM member_profiles WHERE id = $1",
        [user.profileId]
      ),
      query<{ blocked_user_id: string; full_name: string | null; profile_code: string | null }>(
        `SELECT bu.blocked_user_id, mp.full_name, mp.profile_code
         FROM blocked_users bu
         LEFT JOIN member_profiles mp ON mp.user_id = bu.blocked_user_id
         WHERE bu.blocker_user_id = $1`,
        [user.id]
      ),
      query(
        `SELECT s.id, s.status, s.starts_at::text, s.expires_at::text, pl.code, pl.name_en, pl.price_npr
         FROM subscriptions s
         JOIN membership_plans pl ON pl.id = s.plan_id
         WHERE s.user_id = $1 ORDER BY s.created_at DESC`,
        [user.id]
      ),
      query(
        `SELECT p.id, p.amount_npr, p.gateway, p.transaction_uuid, p.gateway_ref_id, p.status, p.created_at::text, pl.code AS plan_code
         FROM payments p
         JOIN membership_plans pl ON pl.id = p.plan_id
         WHERE p.user_id = $1 ORDER BY p.created_at DESC`,
        [user.id]
      ),
    ]);

    return NextResponse.json({
      privacy,
      blockedUsers: blocked.rows,
      subscriptions: subs.rows,
      payments: payments.rows,
    });
  } catch (err) {
    console.error("GET settings error:", err);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    if (body.type === "privacy") {
      await query(
        `UPDATE member_profiles
         SET profile_visibility = COALESCE($1, profile_visibility),
             photo_visibility = COALESCE($2, photo_visibility),
             contact_visibility = COALESCE($3, contact_visibility),
             updated_at = NOW()
         WHERE id = $4`,
        [body.profileVisibility ?? null, body.photoVisibility ?? null, body.contactVisibility ?? null, user.profileId]
      );
      return NextResponse.json({ success: true });
    }

    if (body.type === "password") {
      const u = await queryOne<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [
        user.id,
      ]);
      if (!u || !verifyPassword(String(body.currentPassword ?? ""), u.password_hash)) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      if (String(body.newPassword ?? "").length < 8) {
        return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
      }
      await query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [
        hashPassword(String(body.newPassword)),
        user.id,
      ]);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown update type" }, { status: 400 });
  } catch (err) {
    console.error("PATCH settings error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await query("UPDATE users SET account_status = 'deleted', updated_at = NOW() WHERE id = $1", [
      user.id,
    ]);
    await query("UPDATE member_profiles SET profile_visibility = 'hidden' WHERE user_id = $1", [user.id]);
    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE account error:", err);
    return NextResponse.json({ error: "Could not delete account" }, { status: 500 });
  }
}
