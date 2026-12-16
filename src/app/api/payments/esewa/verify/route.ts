import { NextRequest, NextResponse } from "next/server";
import { queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { activateSubscriptionForPayment, signEsewaMessage } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const transactionUuid = String(body.transactionUuid ?? "");
    const signature = String(body.signature ?? "");

    const payment = await queryOne<{
      id: string;
      user_id: string;
      amount_npr: number;
      gateway: string;
      status: string;
    }>(
      "SELECT id, user_id, amount_npr, gateway, status FROM payments WHERE transaction_uuid = $1 AND gateway = 'esewa'",
      [transactionUuid]
    );

    if (!payment || payment.user_id !== user.id) {
      return NextResponse.json({ error: "Payment transaction not found." }, { status: 404 });
    }

    const productCode = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
    const expectedSig = signEsewaMessage(payment.amount_npr, transactionUuid, productCode);

    // Server-side cryptographic signature verification (never trust client status blindly)
    if (signature !== expectedSig) {
      return NextResponse.json({ error: "Invalid eSewa signature verification." }, { status: 400 });
    }

    if (process.env.ESEWA_ENV === "live") {
      const statusUrl = `https://epay.esewa.com.np/api/epay/transaction/status/?product_code=${encodeURIComponent(productCode)}&total_amount=${payment.amount_npr}&transaction_uuid=${encodeURIComponent(transactionUuid)}`;
      const remoteRes = await fetch(statusUrl);
      const remoteJson = await remoteRes.json();
      if (!remoteRes.ok || remoteJson.status !== "COMPLETE") {
        return NextResponse.json({ error: "eSewa server verification failed." }, { status: 400 });
      }
    }

    const refId = `ESW-${transactionUuid.slice(-8)}`;
    await activateSubscriptionForPayment({
      paymentId: payment.id,
      gatewayRefId: refId,
      verificationPayload: JSON.stringify({ verifiedVia: "esewa_server_check", transactionUuid }),
    });

    return NextResponse.json({ success: true, status: "verified", gatewayRefId: refId });
  } catch (err) {
    console.error("eSewa verify error:", err);
    return NextResponse.json({ error: "eSewa verification failed." }, { status: 500 });
  }
}
