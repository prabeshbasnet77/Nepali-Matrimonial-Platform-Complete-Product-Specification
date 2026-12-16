import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { queryOne } from "@/db";
import { activateSubscriptionForPayment } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sigHeader = req.headers.get("x-sajilo-webhook-signature") ?? "";
    const webhookSecret = process.env.SESSION_SECRET || "sajilo-milan-dev-secret-change-in-production-2026";
    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

    if (!sigHeader || sigHeader !== expected) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as {
      transactionUuid?: string;
      gatewayRefId?: string;
      status?: string;
    };

    if (payload.status !== "COMPLETE" || !payload.transactionUuid) {
      return NextResponse.json({ received: true });
    }

    const payment = await queryOne<{ id: string }>(
      "SELECT id FROM payments WHERE transaction_uuid = $1",
      [payload.transactionUuid]
    );
    if (!payment) return NextResponse.json({ error: "Transaction unknown" }, { status: 404 });

    await activateSubscriptionForPayment({
      paymentId: payment.id,
      gatewayRefId: payload.gatewayRefId ?? `WH-${payload.transactionUuid.slice(-8)}`,
      verificationPayload: rawBody,
    });

    return NextResponse.json({ received: true, verified: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
