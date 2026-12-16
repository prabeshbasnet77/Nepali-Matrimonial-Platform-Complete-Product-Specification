import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { checkRateLimit, generateId, sha256 } from "@/lib/security";

const forgotSchema = z.object({
  identifier: z.string().min(3),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`forgot:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Provide a valid email or phone." }, { status: 400 });
    }

    const idLower = parsed.data.identifier.trim().toLowerCase();
    const user = await queryOne<{ id: string; email: string }>(
      "SELECT id, email FROM users WHERE LOWER(email) = $1 OR phone = $1 LIMIT 1",
      [idLower]
    );

    if (!user) {
      // Do not leak user existence in production messaging
      return NextResponse.json({
        success: true,
        message: "If an account matches, a 6-digit recovery OTP has been issued.",
      });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await query(
      `INSERT INTO otp_codes (id, user_id, target, purpose, code_hash, expires_at)
       VALUES ($1,$2,$3,'password_reset',$4, NOW() + INTERVAL '15 minutes')`,
      [generateId("otp"), user.id, user.email.toLowerCase(), sha256(otpCode)]
    );

    return NextResponse.json({
      success: true,
      message: "If an account matches, a 6-digit recovery OTP has been issued.",
      sandboxResetOtp: !process.env.EMAIL_SMTP_URL ? otpCode : undefined,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process password reset." }, { status: 500 });
  }
}
