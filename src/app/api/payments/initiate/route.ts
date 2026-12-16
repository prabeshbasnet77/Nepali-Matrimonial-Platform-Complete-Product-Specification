import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";
import { signEsewaMessage } from "@/lib/payments";

const initSchema = z.object({
  planId: z.string().min(2),
  gateway: z.enum(["esewa", "khalti", "bank_transfer"]),
  gatewayRefId: z.string().optional(),
  receiptStoragePath: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

    const body = await req.json();
    const parsed = initSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request." }, { status: 400 });
    }

    const plan = await queryOne<{ id: string; code: string; price_npr: number; is_active: boolean }>(
      "SELECT id, code, price_npr, is_active FROM membership_plans WHERE id = $1",
      [parsed.data.planId]
    );
    if (!plan || !plan.is_active || plan.price_npr <= 0) {
      return NextResponse.json({ error: "Selected paid plan is invalid." }, { status: 400 });
    }

    const paymentId = generateId("pay");
    const transactionUuid = `SM-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    if (parsed.data.gateway === "bank_transfer") {
      if (!parsed.data.gatewayRefId?.trim()) {
        return NextResponse.json({ error: "Bank reference ID is required." }, { status: 400 });
      }
      await query(
        `INSERT INTO payments (id, user_id, plan_id, amount_npr, gateway, transaction_uuid, gateway_ref_id, receipt_storage_path, status)
         VALUES ($1,$2,$3,$4,'bank_transfer',$5,$6,$7,'pending_verification')`,
        [
          paymentId,
          user.id,
          plan.id,
          plan.price_npr,
          transactionUuid,
          sanitizeText(parsed.data.gatewayRefId, 80),
          parsed.data.receiptStoragePath ?? null,
        ]
      );
      return NextResponse.json({
        success: true,
        paymentId,
        transactionUuid,
        status: "pending_verification",
      });
    }

    await query(
      `INSERT INTO payments (id, user_id, plan_id, amount_npr, gateway, transaction_uuid, status)
       VALUES ($1,$2,$3,$4,$5,$6,'initiated')`,
      [paymentId, user.id, plan.id, plan.price_npr, parsed.data.gateway, transactionUuid]
    );

    if (parsed.data.gateway === "esewa") {
      const productCode = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
      const signature = signEsewaMessage(plan.price_npr, transactionUuid, productCode);
      return NextResponse.json({
        success: true,
        paymentId,
        transactionUuid,
        amountNpr: plan.price_npr,
        esewaPayload: {
          amount: plan.price_npr,
          total_amount: plan.price_npr,
          transaction_uuid: transactionUuid,
          product_code: productCode,
          signature,
        },
      });
    }

    // Khalti ePayment v2 initiation (sandbox/live)
    const pidx = `pidx_${transactionUuid}`;
    await query("UPDATE payments SET gateway_ref_id = $1 WHERE id = $2", [pidx, paymentId]);

    return NextResponse.json({
      success: true,
      paymentId,
      transactionUuid,
      amountNpr: plan.price_npr,
      khaltiPayload: {
        pidx,
        amountPaisa: plan.price_npr * 100,
      },
    });
  } catch (err) {
    console.error("POST /api/payments/initiate error:", err);
    return NextResponse.json({ error: "Payment initiation failed." }, { status: 500 });
  }
}
