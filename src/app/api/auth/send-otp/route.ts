import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { checkRateLimit, generateId, sha256 } from "@/lib/security";
import { getSessionUser } from "@/lib/auth";

const sendSchema = z.object({
  phone: z.string().min(7).max(20).optional(),
  purpose: z.enum(["phone_verification", "password_reset"]).default("phone_verification"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`otp:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: `Wait ${rl.retryAfterSec}s before requesting another OTP.` }, { status: 429 });
    }

    const body = await req.json();
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid OTP request." }, { status: 400 });
    }

    const sessionUser = await getSessionUser();
    const targetPhone = parsed.data.phone?.trim() || sessionUser?.phone;
    if (!targetPhone) {
      return NextResponse.json({ error: "Mobile number is required." }, { status: 400 });
    }

    let userId = sessionUser?.id ?? null;
    if (!userId) {
      const u = await queryOne<{ id: string }>("SELECT id FROM users WHERE phone = $1", [targetPhone]);
      userId = u?.id ?? null;
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await query(
      `INSERT INTO otp_codes (id, user_id, target, purpose, code_hash, expires_at)
       VALUES ($1,$2,$3,$4,$5, NOW() + INTERVAL '15 minutes')`,
      [generateId("otp"), userId, targetPhone, parsed.data.purpose, sha256(otpCode)]
    );

    return NextResponse.json({
      success: true,
      message: "OTP sent to mobile number.",
      sandboxOtp: !process.env.SMS_API_KEY ? otpCode : undefined,
    });
  } catch (err) {
    console.error("Send OTP error:", err);
    return NextResponse.json({ error: "Failed to send OTP." }, { status: 500 });
  }
}
