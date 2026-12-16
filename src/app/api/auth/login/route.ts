import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { checkRateLimit, verifyPassword } from "@/lib/security";
import { logAuditEvent, setSessionCookie, UserRole } from "@/lib/auth";

const loginSchema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide valid credentials." }, { status: 400 });
    }

    const identifier = parsed.data.identifier.trim().toLowerCase();
    const user = await queryOne<{
      id: string;
      email: string;
      phone: string | null;
      password_hash: string;
      role: UserRole;
      account_status: string;
    }>(
      `SELECT id, email, phone, password_hash, role, account_status
       FROM users
       WHERE LOWER(email) = $1 OR phone = $1
       LIMIT 1`,
      [identifier]
    );

    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email/phone or password." }, { status: 401 });
    }

    if (user.account_status !== "active") {
      return NextResponse.json(
        { error: `Your account is currently ${user.account_status}. Please contact support.` },
        { status: 403 }
      );
    }

    await query("UPDATE users SET last_login_at = NOW() WHERE id = $1", [user.id]);
    await setSessionCookie(user.id, user.role);

    if (user.role !== "member") {
      await logAuditEvent({
        actorUserId: user.id,
        actorRole: user.role,
        action: "ADMIN_LOGIN",
        targetType: "user",
        targetId: user.id,
        ipAddress: ip,
      });
    }

    return NextResponse.json({
      success: true,
      role: user.role,
      redirectTo: user.role === "member" ? "/dashboard" : "/admin",
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to process login." }, { status: 500 });
  }
}
