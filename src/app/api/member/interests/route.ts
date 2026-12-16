import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";
import { calculateAge } from "@/lib/nepal-data";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const direction = req.nextUrl.searchParams.get("direction") ?? "received";
    const isReceived = direction === "received";

    const rows = await query<{
      interest_id: string;
      status: string;
      message: string | null;
      created_at: string;
      profile_id: string;
      profile_code: string;
      full_name: string;
      date_of_birth: string;
      city: string;
      district: string;
      province: string;
      verification_status: string;
      profession: string | null;
      photo_url: string | null;
    }>(
      `SELECT i.id AS interest_id, i.status, i.message, i.created_at::text,
              mp.id AS profile_id, mp.profile_code, mp.full_name, mp.date_of_birth::text,
              mp.city, mp.district, mp.province, mp.verification_status,
              cd.profession,
              (SELECT pp.photo_url FROM profile_photos pp WHERE pp.profile_id = mp.id ORDER BY pp.is_primary DESC LIMIT 1) AS photo_url
       FROM interests i
       JOIN member_profiles mp ON mp.id = ${isReceived ? "i.sender_profile_id" : "i.receiver_profile_id"}
       LEFT JOIN career_details cd ON cd.profile_id = mp.id
       WHERE ${isReceived ? "i.receiver_profile_id" : "i.sender_profile_id"} = $1
       ORDER BY i.created_at DESC`,
      [user.profileId]
    );

    return NextResponse.json({
      items: rows.rows.map((r) => ({ ...r, age: calculateAge(r.date_of_birth) })),
    });
  } catch (err) {
    console.error("GET interests error:", err);
    return NextResponse.json({ error: "Failed to load interests" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

    const body = await req.json();
    const receiverId = String(body.receiverProfileId ?? "");
    if (!receiverId || receiverId === user.profileId) {
      return NextResponse.json({ error: "Invalid recipient profile." }, { status: 400 });
    }

    const receiver = await queryOne<{ id: string; user_id: string; full_name: string }>(
      "SELECT id, user_id, full_name FROM member_profiles WHERE id = $1",
      [receiverId]
    );
    if (!receiver) return NextResponse.json({ error: "Recipient profile not found." }, { status: 404 });

    // Check block
    const blocked = await queryOne<{ id: string }>(
      `SELECT id FROM blocked_users
       WHERE (blocker_user_id = $1 AND blocked_user_id = $2)
          OR (blocker_user_id = $2 AND blocked_user_id = $1)`,
      [user.id, receiver.user_id]
    );
    if (blocked) return NextResponse.json({ error: "Cannot send interest to this member." }, { status: 403 });

    // Enforce monthly interest limit from active plan
    const limitRow = await queryOne<{ monthly_interest_limit: number }>(
      `SELECT COALESCE((
        SELECT pl.monthly_interest_limit FROM subscriptions s
        JOIN membership_plans pl ON pl.id = s.plan_id
        WHERE s.user_id = $1 AND s.status = 'active' AND s.expires_at > NOW()
        ORDER BY s.expires_at DESC LIMIT 1
      ), 5) AS monthly_interest_limit`,
      [user.id]
    );
    const sentThisMonth = await queryOne<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM interests
       WHERE sender_profile_id = $1 AND created_at > NOW() - INTERVAL '30 days'`,
      [user.profileId]
    );
    if (Number(sentThisMonth?.cnt ?? 0) >= (limitRow?.monthly_interest_limit ?? 5)) {
      return NextResponse.json(
        { error: "Monthly interest limit reached for your current plan. Upgrade in Membership to send more." },
        { status: 403 }
      );
    }

    const existing = await queryOne<{ id: string; status: string }>(
      `SELECT id, status FROM interests
       WHERE (sender_profile_id = $1 AND receiver_profile_id = $2)
          OR (sender_profile_id = $2 AND receiver_profile_id = $1)`,
      [user.profileId, receiverId]
    );

    if (existing) {
      if (existing.status === "withdrawn") {
        await query(
          "UPDATE interests SET status = 'pending', sender_profile_id = $1, receiver_profile_id = $2, message = $3, updated_at = NOW() WHERE id = $4",
          [user.profileId, receiverId, body.message ? sanitizeText(body.message, 500) : null, existing.id]
        );
        return NextResponse.json({ success: true, interestId: existing.id });
      }
      return NextResponse.json({ error: `An interest already exists (${existing.status}).` }, { status: 409 });
    }

    const intId = generateId("int");
    await query(
      `INSERT INTO interests (id, sender_profile_id, receiver_profile_id, status, message)
       VALUES ($1,$2,$3,'pending',$4)`,
      [intId, user.profileId, receiverId, body.message ? sanitizeText(body.message, 500) : null]
    );

    await query(
      `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
       VALUES ($1,$2,'interest_received','New Interest Received','नयाँ प्रस्ताव प्राप्त भयो',$3,$4,'/dashboard/interests-received')`,
      [
        generateId("not"),
        receiver.user_id,
        `${user.fullName ?? "A member"} sent you a matrimonial interest.`,
        `${user.fullName ?? "एक सदस्य"} ले तपाईंलाई विवाह प्रस्ताव पठाउनुभएको छ।`,
      ]
    );

    return NextResponse.json({ success: true, interestId: intId });
  } catch (err) {
    console.error("POST interests error:", err);
    return NextResponse.json({ error: "Failed to send interest" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const interestId = String(body.interestId ?? "");
    const action = body.action as "accept" | "reject" | "withdraw";

    const interest = await queryOne<{
      id: string;
      sender_profile_id: string;
      receiver_profile_id: string;
      status: string;
    }>("SELECT * FROM interests WHERE id = $1", [interestId]);

    if (!interest) return NextResponse.json({ error: "Interest not found." }, { status: 404 });

    if (action === "withdraw") {
      if (interest.sender_profile_id !== user.profileId) {
        return NextResponse.json({ error: "Only sender can withdraw." }, { status: 403 });
      }
      await query("UPDATE interests SET status = 'withdrawn', updated_at = NOW() WHERE id = $1", [
        interest.id,
      ]);
      return NextResponse.json({ success: true, status: "withdrawn" });
    }

    if (interest.receiver_profile_id !== user.profileId) {
      return NextResponse.json({ error: "Only recipient can accept or decline." }, { status: 403 });
    }

    const nextStatus = action === "accept" ? "accepted" : "rejected";
    await query(
      "UPDATE interests SET status = $1, responded_at = NOW(), updated_at = NOW() WHERE id = $2",
      [nextStatus, interest.id]
    );

    if (nextStatus === "accepted") {
      const [p1, p2] = [interest.sender_profile_id, interest.receiver_profile_id].sort();
      await query(
        `INSERT INTO conversations (id, participant_one_id, participant_two_id, last_message_at, last_message_preview)
         VALUES ($1,$2,$3,NOW(),'Interest accepted — begin your conversation respectfully.')
         ON CONFLICT (participant_one_id, participant_two_id) DO NOTHING`,
        [generateId("conv"), p1, p2]
      );

      const senderProf = await queryOne<{ user_id: string }>(
        "SELECT user_id FROM member_profiles WHERE id = $1",
        [interest.sender_profile_id]
      );
      if (senderProf) {
        await query(
          `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
           VALUES ($1,$2,'interest_accepted','Interest Accepted','प्रस्ताव स्वीकृत भयो',$3,$4,'/dashboard/messages')`,
          [
            generateId("not"),
            senderProf.user_id,
            `${user.fullName ?? "Member"} accepted your interest! You can now exchange messages.`,
            `${user.fullName ?? "सदस्य"} ले तपाईंको प्रस्ताव स्वीकार गर्नुभयो!`,
          ]
        );
      }
    }

    return NextResponse.json({ success: true, status: nextStatus });
  } catch (err) {
    console.error("PATCH interests error:", err);
    return NextResponse.json({ error: "Failed to update interest" }, { status: 500 });
  }
}
