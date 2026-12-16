import { NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || !hasAdminPermission(user.role, "overview.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      totalUsers,
      activeMembers,
      newRegs,
      verifiedProfiles,
      pendingVerifications,
      revenueRow,
      subStats,
      openReports,
      pendingPayments,
    ] = await Promise.all([
      queryOne<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM users WHERE account_status <> 'deleted'"),
      queryOne<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM users WHERE role = 'member' AND account_status = 'active'"
      ),
      queryOne<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM users WHERE role = 'member' AND created_at > NOW() - INTERVAL '30 days'"
      ),
      queryOne<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM member_profiles WHERE verification_status = 'verified'"
      ),
      queryOne<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM profile_verifications WHERE status = 'pending'"
      ),
      queryOne<{ total: string }>(
        "SELECT COALESCE(SUM(amount_npr), 0)::text AS total FROM payments WHERE status = 'verified'"
      ),
      query<{ code: string; cnt: string }>(
        `SELECT pl.code, COUNT(s.id)::text AS cnt
         FROM membership_plans pl
         LEFT JOIN subscriptions s ON s.plan_id = pl.id AND s.status = 'active' AND s.expires_at > NOW()
         GROUP BY pl.code`
      ),
      queryOne<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM reports WHERE status IN ('open','under_review')"),
      queryOne<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM payments WHERE status = 'pending_verification'"),
    ]);

    return NextResponse.json({
      adminUser: user,
      kpis: {
        totalUsers: Number(totalUsers?.cnt ?? 0),
        activeMembers: Number(activeMembers?.cnt ?? 0),
        newRegistrations30d: Number(newRegs?.cnt ?? 0),
        verifiedProfiles: Number(verifiedProfiles?.cnt ?? 0),
        pendingVerifications: Number(pendingVerifications?.cnt ?? 0),
        totalRevenueNpr: Number(revenueRow?.total ?? 0),
        openReports: Number(openReports?.cnt ?? 0),
        pendingPayments: Number(pendingPayments?.cnt ?? 0),
      },
      subscriptionStats: subStats.rows.map((r) => ({ code: r.code, count: Number(r.cnt) })),
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
