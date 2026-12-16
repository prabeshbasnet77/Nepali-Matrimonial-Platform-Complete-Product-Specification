import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { activateSubscriptionForPayment } from "@/lib/payments";

export async function GET() {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "payments.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [payments, plans] = await Promise.all([
      query(
        `SELECT p.*, p.created_at::text, p.paid_at::text,
                u.email AS user_email, mp.full_name, pl.code AS plan_code
         FROM payments p
         JOIN users u ON u.id = p.user_id
         LEFT JOIN member_profiles mp ON mp.user_id = u.id
         JOIN membership_plans pl ON pl.id = p.plan_id
         ORDER BY CASE WHEN p.status = 'pending_verification' THEN 0 ELSE 1 END, p.created_at DESC`
      ),
      query("SELECT * FROM membership_plans ORDER BY price_npr ASC"),
    ]);

    return NextResponse.json({ payments: payments.rows, plans: plans.rows });
  } catch (err) {
    console.error("GET admin payments error:", err);
    return NextResponse.json({ error: "Failed to load payments" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "payments.write")) {
      return NextResponse.json({ error: "Forbidden: Super Admin required for payment changes" }, { status: 403 });
    }

    const body = await req.json();

    // Update configurable NPR plan pricing/limits
    if (body.planId && body.priceNpr !== undefined) {
      await query(
        `UPDATE membership_plans
         SET price_npr = $1,
             duration_days = COALESCE($2, duration_days),
             monthly_interest_limit = COALESCE($3, monthly_interest_limit),
             updated_at = NOW()
         WHERE id = $4`,
        [
          Math.max(0, Number(body.priceNpr)),
          body.durationDays ? Number(body.durationDays) : null,
          body.monthlyInterestLimit ? Number(body.monthlyInterestLimit) : null,
          body.planId,
        ]
      );
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "PLAN_PRICING_UPDATED",
        targetType: "membership_plan",
        targetId: body.planId,
        details: body,
      });
      return NextResponse.json({ success: true });
    }

    const paymentId = String(body.paymentId ?? "");
    const action = body.action as "verify" | "reject" | "refund";

    const payment = await queryOne<{
      id: string;
      gateway_ref_id: string | null;
      subscription_id: string | null;
      status: string;
    }>("SELECT id, gateway_ref_id, subscription_id, status FROM payments WHERE id = $1", [paymentId]);

    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

    if (action === "verify") {
      await activateSubscriptionForPayment({
        paymentId: payment.id,
        gatewayRefId: payment.gateway_ref_id ?? `ADMIN-VER-${Date.now()}`,
        verificationPayload: JSON.stringify({ verifiedByAdmin: admin.email }),
        verifiedByUserId: admin.id,
      });
      return NextResponse.json({ success: true });
    }

    if (action === "refund") {
      if (!hasAdminPermission(admin.role, "payments.refund")) {
        return NextResponse.json({ error: "Refund permission denied" }, { status: 403 });
      }
      await query("UPDATE payments SET status = 'refunded', updated_at = NOW() WHERE id = $1", [payment.id]);
      if (payment.subscription_id) {
        await query("UPDATE subscriptions SET status = 'cancelled', updated_at = NOW() WHERE id = $1", [
          payment.subscription_id,
        ]);
      }
      await logAuditEvent({
        actorUserId: admin.id,
        actorRole: admin.role,
        action: "PAYMENT_REFUNDED",
        targetType: "payment",
        targetId: payment.id,
      });
      return NextResponse.json({ success: true });
    }

    await query("UPDATE payments SET status = 'failed', updated_at = NOW() WHERE id = $1", [payment.id]);
    await logAuditEvent({
      actorUserId: admin.id,
      actorRole: admin.role,
      action: "PAYMENT_REJECTED",
      targetType: "payment",
      targetId: payment.id,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH admin payments error:", err);
    return NextResponse.json({ error: "Failed to update payment" }, { status: 500 });
  }
}
