import { NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { searchProfiles } from "@/lib/matching";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!user.profileId) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const [profileRow, interestsRec, interestsSent, shortlistsCnt, unreadMsg, unreadNotif, subRow] =
      await Promise.all([
        queryOne<{
          profile_completion: number;
          views_count: number;
          verification_status: string;
          is_draft: boolean;
          gender: string;
        }>(
          "SELECT profile_completion, views_count, verification_status, is_draft, gender FROM member_profiles WHERE id = $1",
          [user.profileId]
        ),
        queryOne<{ cnt: string }>(
          "SELECT COUNT(*)::text AS cnt FROM interests WHERE receiver_profile_id = $1 AND status = 'pending'",
          [user.profileId]
        ),
        queryOne<{ cnt: string }>(
          "SELECT COUNT(*)::text AS cnt FROM interests WHERE sender_profile_id = $1",
          [user.profileId]
        ),
        queryOne<{ cnt: string }>(
          "SELECT COUNT(*)::text AS cnt FROM shortlists WHERE profile_id = $1",
          [user.profileId]
        ),
        queryOne<{ cnt: string }>(
          `SELECT COUNT(*)::text AS cnt FROM messages m
           JOIN conversations c ON c.id = m.conversation_id
           WHERE (c.participant_one_id = $1 OR c.participant_two_id = $1)
             AND m.sender_profile_id <> $1 AND m.is_read = FALSE`,
          [user.profileId]
        ),
        queryOne<{ cnt: string }>(
          "SELECT COUNT(*)::text AS cnt FROM notifications WHERE user_id = $1 AND is_read = FALSE",
          [user.id]
        ),
        queryOne<{
          code: string;
          name_en: string;
          expires_at: string;
          monthly_interest_limit: number;
        }>(
          `SELECT pl.code, pl.name_en, s.expires_at::text, pl.monthly_interest_limit
           FROM subscriptions s
           JOIN membership_plans pl ON pl.id = s.plan_id
           WHERE s.user_id = $1 AND s.status = 'active' AND s.expires_at > NOW()
           ORDER BY s.expires_at DESC LIMIT 1`,
          [user.id]
        ),
      ]);

    const preferredGender =
      profileRow?.gender === "male" ? "female" : profileRow?.gender === "female" ? "male" : "all";
    const matches = await searchProfiles({ gender: preferredGender, limit: 4 }, user);

    return NextResponse.json({
      user,
      stats: {
        profileCompletion: profileRow?.profile_completion ?? 0,
        profileViews: profileRow?.views_count ?? 0,
        verificationStatus: profileRow?.verification_status ?? "unverified",
        isDraft: profileRow?.is_draft ?? false,
        pendingInterestsReceived: Number(interestsRec?.cnt ?? 0),
        interestsSentCount: Number(interestsSent?.cnt ?? 0),
        shortlistedCount: Number(shortlistsCnt?.cnt ?? 0),
        unreadMessages: Number(unreadMsg?.cnt ?? 0),
        unreadNotifications: Number(unreadNotif?.cnt ?? 0),
      },
      subscription: subRow ?? {
        code: "FREE",
        name_en: "Free Parichaya",
        expires_at: null,
        monthly_interest_limit: 5,
      },
      recommendedMatches: matches.profiles,
    });
  } catch (err) {
    console.error("Dashboard overview error:", err);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
