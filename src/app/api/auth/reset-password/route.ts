import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { hashPassword, sha256 } from "@/lib/security";

const resetSchema = z.object({
  identifier: z.string().min(3),
  code: z.string().length(6),
  newPassword: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Provide valid identifier, 6-digit OTP, and password (8+ chars)." }, { status: 400 });
    }

    const idLower = parsed.data.identifier.trim().toLowerCase();
    const user = await queryOne<{ id: string; email: string }>(
      "SELECT id, email FROM users WHERE LOWER(email) = $1 OR phone = $1 LIMIT 1",
      [idLower]
    );
    if (!user) {
      return NextResponse.json({ error: "Invalid recovery code or account." }, { status: 400 });
    }

    const otpRow = await queryOne<{ id: string; code_hash: string; expires_at: string; attempts: number }>(
      `SELECT id, code_hash, expires_at::text, attempts
       FROM otp_codes
       WHERE target = $1 AND purpose = 'password_reset' AND consumed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [user.email.toLowerCase()]
    );

    if (!otpRow || new Date(otpRow.expires_at).getTime() < Date.now() || otpRow.attempts >= 5) {
      return NextResponse.json({ error: "Recovery OTP is invalid or expired." }, { status: 400 });
    }

    if (otpRow.code_hash !== sha256(parsed.data.code)) {
      await query("UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1", [otpRow.id]);
      return NextResponse.json({ error: "Incorrect recovery OTP." }, { status: 400 });
    }

    await query("UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1", [otpRow.id]);
    await query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [
      hashPassword(parsed.data.newPassword),
      user.id,
    ]);

    return NextResponse.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}
