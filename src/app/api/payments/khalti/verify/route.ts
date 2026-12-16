import { NextRequest, NextResponse } from "next/server";
import { queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { activateSubscriptionForPayment } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const transactionUuid = String(body.transactionUuid ?? "");
    const pidx = String(body.pidx ?? "");

    const payment = await queryOne<{
      id: string;
      user_id: string;
      amount_npr: number;
      gateway_ref_id: string | null;
      status: string;
    }>(
      "SELECT id, user_id, amount_npr, gateway_ref_id, status FROM payments WHERE transaction_uuid = $1 AND gateway = 'khalti'",
      [transactionUuid]
    );

    if (!payment || payment.user_id !== user.id) {
      return NextResponse.json({ error: "Khalti transaction not found." }, { status: 404 });
    }

    if (!pidx || pidx !== payment.gateway_ref_id) {
      return NextResponse.json({ error: "Invalid Khalti PIDX verification token." }, { status: 400 });
    }

    if (process.env.KHALTI_ENV === "live" && process.env.KHALTI_SECRET_KEY) {
      const lookupRes = await fetch("https://khalti.com/api/v2/epayment/lookup/", {
        method: "POST",
        headers: {
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pidx }),
      });
      const lookupJson = await lookupRes.json();
      if (
        !lookupRes.ok ||
        lookupJson.status !== "Completed" ||
        Number(lookupJson.total_amount) !== payment.amount_npr * 100
      ) {
        return NextResponse.json({ error: "Khalti lookup verification failed." }, { status: 400 });
      }
    }

    const refId = `KHL-${transactionUuid.slice(-8)}`;
    await activateSubscriptionForPayment({
      paymentId: payment.id,
      gatewayRefId: refId,
      verificationPayload: JSON.stringify({ verifiedVia: "khalti_lookup", pidx }),
    });

    return NextResponse.json({ success: true, status: "verified", gatewayRefId: refId });
  } catch (err) {
    console.error("Khalti verify error:", err);
    return NextResponse.json({ error: "Khalti verification failed." }, { status: 500 });
  }
}
