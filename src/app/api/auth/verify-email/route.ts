import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { generateId, sha256 } from "@/lib/security";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (!token) {
      // Re-issue verification token for logged-in user
      const user = await getSessionUser();
      if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      const newToken = generateId("emv");
      await query(
        `INSERT INTO email_verifications (id, user_id, token_hash, expires_at)
         VALUES ($1,$2,$3, NOW() + INTERVAL '24 hours')`,
        [generateId("ev"), user.id, sha256(newToken)]
      );
      return NextResponse.json({
        success: true,
        sandboxEmailToken: !process.env.EMAIL_SMTP_URL ? newToken : undefined,
      });
    }

    const row = await queryOne<{ id: string; user_id: string; expires_at: string; verified_at: string | null }>(
      `SELECT id, user_id, expires_at::text, verified_at::text
       FROM email_verifications
       WHERE token_hash = $1 LIMIT 1`,
      [sha256(token)]
    );

    if (!row || row.verified_at || new Date(row.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "Verification token is invalid or expired." }, { status: 400 });
    }

    await query("UPDATE email_verifications SET verified_at = NOW() WHERE id = $1", [row.id]);
    await query("UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = $1", [row.user_id]);

    return NextResponse.json({ success: true, emailVerified: true });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json({ error: "Email verification failed." }, { status: 500 });
  }
}
