import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { sha256 } from "@/lib/security";
import { getSessionUser } from "@/lib/auth";

const verifySchema = z.object({
  phone: z.string().min(7).max(20).optional(),
  code: z.string().length(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid 6-digit OTP code." }, { status: 400 });
    }

    const sessionUser = await getSessionUser();
    const targetPhone = parsed.data.phone?.trim() || sessionUser?.phone;
    if (!targetPhone) {
      return NextResponse.json({ error: "Mobile number is required." }, { status: 400 });
    }

    const otpRow = await queryOne<{
      id: string;
      user_id: string | null;
      code_hash: string;
      attempts: number;
      expires_at: string;
      consumed_at: string | null;
    }>(
      `SELECT id, user_id, code_hash, attempts, expires_at::text, consumed_at::text
       FROM otp_codes
       WHERE target = $1 AND purpose = 'phone_verification' AND consumed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [targetPhone]
    );

    if (!otpRow) {
      return NextResponse.json({ error: "No active OTP found. Please request a new code." }, { status: 400 });
    }

    if (new Date(otpRow.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "OTP has expired. Request a new code." }, { status: 400 });
    }

    if (otpRow.attempts >= 5) {
      return NextResponse.json({ error: "Too many incorrect attempts. Request a new code." }, { status: 429 });
    }

    if (otpRow.code_hash !== sha256(parsed.data.code)) {
      await query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1", [otpRow.id]);
      return NextResponse.json({ error: "Incorrect OTP code." }, { status: 400 });
    }

    await query("UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1", [otpRow.id]);
    const uid = otpRow.user_id ?? sessionUser?.id;
    if (uid) {
      await query("UPDATE users SET phone_verified = TRUE, updated_at = NOW() WHERE id = $1", [uid]);
    }

    return NextResponse.json({ success: true, phoneVerified: true });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}
