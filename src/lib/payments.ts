import crypto from "node:crypto";
import { query, queryOne } from "@/db";
import { generateId } from "./security";
import { logAuditEvent } from "./auth";

export function signEsewaMessage(totalAmount: number, transactionUuid: string, productCode: string): string {
  const secret = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
  const msg = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return crypto.createHmac("sha256", secret).update(msg).digest("base64");
}

export async function activateSubscriptionForPayment(params: {
  paymentId: string;
  gatewayRefId: string;
  verificationPayload: string;
  verifiedByUserId?: string | null;
}) {
  const payment = await queryOne<{
    id: string;
    user_id: string;
    plan_id: string;
    amount_npr: number;
    status: string;
    duration_days: number;
    code: string;
  }>(
    `SELECT p.id, p.user_id, p.plan_id, p.amount_npr, p.status, pl.duration_days, pl.code
     FROM payments p
     JOIN membership_plans pl ON pl.id = p.plan_id
     WHERE p.id = $1`,
    [params.paymentId]
  );

  if (!payment) throw new Error("Payment record not found");
  if (payment.status === "verified") return { alreadyVerified: true, payment };

  const subId = generateId("sub");
  await query(
    "UPDATE subscriptions SET status = 'expired', updated_at = NOW() WHERE user_id = $1 AND status = 'active'",
    [payment.user_id]
  );

  await query(
    `INSERT INTO subscriptions (id, user_id, plan_id, status, starts_at, expires_at)
     VALUES ($1,$2,$3,'active',NOW(), NOW() + ($4 || ' days')::INTERVAL)`,
    [subId, payment.user_id, payment.plan_id, String(payment.duration_days)]
  );

  await query(
    `UPDATE payments
     SET status = 'verified',
         subscription_id = $1,
         gateway_ref_id = $2,
         verification_payload = $3,
         verified_by = $4,
         paid_at = NOW(),
         updated_at = NOW()
     WHERE id = $5`,
    [
      subId,
      params.gatewayRefId,
      params.verificationPayload,
      params.verifiedByUserId ?? null,
      payment.id,
    ]
  );

  await query(
    `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
     VALUES ($1,$2,'membership','Membership Upgraded','सदस्यता अपग्रेड भयो',$3,$4,'/dashboard/membership')`,
    [
      generateId("not"),
      payment.user_id,
      `Your ${payment.code} membership is now active (Ref: ${params.gatewayRefId}).`,
      `तपाईंको ${payment.code} सदस्यता सक्रिय भएको छ।`,
    ]
  );

  await logAuditEvent({
    actorUserId: params.verifiedByUserId ?? payment.user_id,
    actorRole: params.verifiedByUserId ? "admin" : "member",
    action: "PAYMENT_VERIFIED",
    targetType: "payment",
    targetId: payment.id,
    details: { planCode: payment.code, amountNpr: payment.amount_npr, ref: params.gatewayRefId },
  });

  return { alreadyVerified: false, subscriptionId: subId, payment };
}
