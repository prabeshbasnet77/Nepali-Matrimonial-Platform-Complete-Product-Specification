import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, maskPhoneNumbersInMessage, sanitizeText } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const conversationId = req.nextUrl.searchParams.get("conversationId");

    const convs = await query<{
      id: string;
      participant_one_id: string;
      participant_two_id: string;
      last_message_at: string | null;
      last_message_preview: string | null;
      other_profile_id: string;
      other_name: string;
      other_code: string;
      other_photo: string | null;
      unread_count: string;
    }>(
      `SELECT c.id, c.participant_one_id, c.participant_two_id, c.last_message_at::text, c.last_message_preview,
              mp.id AS other_profile_id, mp.full_name AS other_name, mp.profile_code AS other_code,
              (SELECT pp.photo_url FROM profile_photos pp WHERE pp.profile_id = mp.id ORDER BY pp.is_primary DESC LIMIT 1) AS other_photo,
              (SELECT COUNT(*)::text FROM messages m WHERE m.conversation_id = c.id AND m.sender_profile_id <> $1 AND m.is_read = FALSE) AS unread_count
       FROM conversations c
       JOIN member_profiles mp ON mp.id = CASE WHEN c.participant_one_id = $1 THEN c.participant_two_id ELSE c.participant_one_id END
       WHERE c.participant_one_id = $1 OR c.participant_two_id = $1
       ORDER BY c.last_message_at DESC NULLS LAST`,
      [user.profileId]
    );

    let messages: Array<{
      id: string;
      sender_profile_id: string;
      body: string;
      is_read: boolean;
      created_at: string;
    }> = [];

    if (conversationId) {
      const ownsConv = convs.rows.some((c) => c.id === conversationId);
      if (ownsConv) {
        await query(
          "UPDATE messages SET is_read = TRUE, read_at = NOW() WHERE conversation_id = $1 AND sender_profile_id <> $2 AND is_read = FALSE",
          [conversationId, user.profileId]
        );
        const msgRes = await query<{
          id: string;
          sender_profile_id: string;
          body: string;
          is_read: boolean;
          created_at: string;
        }>(
          "SELECT id, sender_profile_id, body, is_read, created_at::text FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC",
          [conversationId]
        );
        messages = msgRes.rows;
      }
    }

    return NextResponse.json({
      conversations: convs.rows.map((c) => ({ ...c, unread_count: Number(c.unread_count) })),
      messages,
      myProfileId: user.profileId,
    });
  } catch (err) {
    console.error("GET messages error:", err);
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const conversationId = String(body.conversationId ?? "");
    const rawBody = sanitizeText(String(body.body ?? ""), 1500);
    if (!conversationId || !rawBody) {
      return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
    }

    const conv = await queryOne<{
      id: string;
      participant_one_id: string;
      participant_two_id: string;
    }>("SELECT * FROM conversations WHERE id = $1", [conversationId]);

    if (
      !conv ||
      (conv.participant_one_id !== user.profileId && conv.participant_two_id !== user.profileId)
    ) {
      return NextResponse.json({ error: "Conversation not accessible." }, { status: 403 });
    }

    const otherProfileId =
      conv.participant_one_id === user.profileId ? conv.participant_two_id : conv.participant_one_id;

    // Verify consent: accepted interest required
    const accepted = await queryOne<{ id: string }>(
      `SELECT id FROM interests
       WHERE ((sender_profile_id = $1 AND receiver_profile_id = $2)
          OR (sender_profile_id = $2 AND receiver_profile_id = $1))
         AND status = 'accepted' LIMIT 1`,
      [user.profileId, otherProfileId]
    );
    if (!accepted) {
      return NextResponse.json(
        { error: "Messaging requires mutual interest acceptance first." },
        { status: 403 }
      );
    }

    // Never expose raw phone numbers / emails automatically inside chat before explicit contact unlock
    const { sanitized, containedContact } = maskPhoneNumbersInMessage(rawBody);

    const msgId = generateId("msg");
    await query(
      "INSERT INTO messages (id, conversation_id, sender_profile_id, body, is_read) VALUES ($1,$2,$3,$4,FALSE)",
      [msgId, conversationId, user.profileId, sanitized]
    );

    await query(
      "UPDATE conversations SET last_message_at = NOW(), last_message_preview = $1 WHERE id = $2",
      [sanitized.slice(0, 120), conversationId]
    );

    const otherUser = await queryOne<{ user_id: string }>(
      "SELECT user_id FROM member_profiles WHERE id = $1",
      [otherProfileId]
    );
    if (otherUser) {
      await query(
        `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
         VALUES ($1,$2,'new_message','New Message','नयाँ सन्देश',$3,$4,'/dashboard/messages')`,
        [
          generateId("not"),
          otherUser.user_id,
          `New message from ${user.fullName ?? "a connection"}`,
          `${user.fullName ?? "तपाईंको जोडी"} बाट नयाँ सन्देश`,
        ]
      );
    }

    return NextResponse.json({
      success: true,
      messageId: msgId,
      body: sanitized,
      contactMasked: containedContact,
    });
  } catch (err) {
    console.error("POST message error:", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
