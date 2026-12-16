import { cookies } from "next/headers";
import { queryOne, query } from "@/db";
import { createSignedToken, verifySignedToken, generateId } from "./security";

export const SESSION_COOKIE_NAME = "sajilo_session";

export type UserRole = "member" | "super_admin" | "moderator" | "support";

export interface AuthenticatedUser {
  id: string;
  email: string;
  phone: string | null;
  role: UserRole;
  accountStatus: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  preferredLanguage: "en" | "ne";
  profileId: string | null;
  fullName: string | null;
  gender: string | null;
  verificationStatus: string | null;
  planCode: "FREE" | "PREMIUM" | "ELITE";
}

export interface SessionPayload {
  uid: string;
  role: UserRole;
  exp: number;
}

export function buildSessionToken(userId: string, role: UserRole): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  return createSignedToken({ uid: userId, role, exp });
}

export async function setSessionCookie(userId: string, role: UserRole) {
  const token = buildSessionToken(userId, role);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifySignedToken<SessionPayload>(token);
  if (!payload?.uid) return null;

  const row = await queryOne<{
    id: string;
    email: string;
    phone: string | null;
    role: UserRole;
    account_status: string;
    email_verified: boolean;
    phone_verified: boolean;
    preferred_language: "en" | "ne";
    profile_id: string | null;
    full_name: string | null;
    gender: string | null;
    verification_status: string | null;
    plan_code: "FREE" | "PREMIUM" | "ELITE" | null;
  }>(
    `SELECT u.id, u.email, u.phone, u.role, u.account_status, u.email_verified, u.phone_verified, u.preferred_language,
            mp.id AS profile_id, mp.full_name, mp.gender, mp.verification_status,
            (
              SELECT pl.code FROM subscriptions s
              JOIN membership_plans pl ON pl.id = s.plan_id
              WHERE s.user_id = u.id AND s.status = 'active' AND s.expires_at > NOW()
              ORDER BY s.expires_at DESC LIMIT 1
            ) AS plan_code
     FROM users u
     LEFT JOIN member_profiles mp ON mp.user_id = u.id
     WHERE u.id = $1`,
    [payload.uid]
  );

  if (!row || row.account_status !== "active") return null;

  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    role: row.role,
    accountStatus: row.account_status,
    emailVerified: row.email_verified,
    phoneVerified: row.phone_verified,
    preferredLanguage: row.preferred_language ?? "en",
    profileId: row.profile_id,
    fullName: row.full_name,
    gender: row.gender,
    verificationStatus: row.verification_status,
    planCode: row.plan_code ?? "FREE",
  };
}

export const ADMIN_PERMISSIONS: Record<Exclude<UserRole, "member">, string[]> = {
  super_admin: [
    "overview.read",
    "users.read",
    "users.write",
    "users.delete",
    "verifications.read",
    "verifications.write",
    "moderation.read",
    "moderation.write",
    "payments.read",
    "payments.write",
    "payments.refund",
    "content.read",
    "content.write",
    "roles.manage",
    "settings.manage",
    "audit.read",
    "notifications.broadcast",
  ],
  moderator: [
    "overview.read",
    "users.read",
    "users.write",
    "verifications.read",
    "verifications.write",
    "moderation.read",
    "moderation.write",
    "content.read",
    "content.write",
    "audit.read",
  ],
  support: [
    "overview.read",
    "users.read",
    "verifications.read",
    "moderation.read",
    "payments.read",
    "content.read",
  ],
};

export function hasAdminPermission(role: UserRole, permission: string): boolean {
  if (role === "member") return false;
  return ADMIN_PERMISSIONS[role]?.includes(permission) ?? false;
}

export async function logAuditEvent(params: {
  actorUserId: string | null;
  actorRole: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  await query(
    `INSERT INTO audit_logs (id, actor_user_id, actor_role, action, target_type, target_id, details_json, ip_address)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      generateId("aud"),
      params.actorUserId,
      params.actorRole,
      params.action,
      params.targetType,
      params.targetId ?? null,
      params.details ? JSON.stringify(params.details) : null,
      params.ipAddress ?? null,
    ]
  );
}
