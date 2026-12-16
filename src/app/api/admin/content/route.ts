import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getSessionUser, hasAdminPermission, logAuditEvent } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "content.read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [banners, stories, faqs, pages] = await Promise.all([
      query("SELECT * FROM homepage_banners ORDER BY sort_order ASC"),
      query("SELECT * FROM success_stories ORDER BY created_at DESC"),
      query("SELECT * FROM faqs ORDER BY sort_order ASC"),
      query("SELECT * FROM cms_pages ORDER BY slug ASC"),
    ]);

    return NextResponse.json({
      banners: banners.rows,
      stories: stories.rows,
      faqs: faqs.rows,
      pages: pages.rows,
    });
  } catch (err) {
    console.error("GET admin content error:", err);
    return NextResponse.json({ error: "Failed to load CMS content" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "content.write")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    if (body.kind === "faq") {
      const id = generateId("faq");
      await query(
        `INSERT INTO faqs (id, category, question_en, question_ne, answer_en, answer_ne, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,10,TRUE)`,
        [
          id,
          body.category ?? "general",
          sanitizeText(body.questionEn, 300),
          sanitizeText(body.questionNe || body.questionEn, 300),
          sanitizeText(body.answerEn, 1500),
          sanitizeText(body.answerNe || body.answerEn, 1500),
        ]
      );
      await logAuditEvent({ actorUserId: admin.id, actorRole: admin.role, action: "FAQ_CREATED", targetType: "faq", targetId: id });
      return NextResponse.json({ success: true, id });
    }

    if (body.kind === "story") {
      const id = generateId("story");
      await query(
        `INSERT INTO success_stories (id, couple_names, location, marriage_date, story_en, story_ne, quote_en, photo_url, is_featured, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE,TRUE)`,
        [
          id,
          sanitizeText(body.coupleNames, 120),
          sanitizeText(body.location, 120),
          sanitizeText(body.marriageDate, 60),
          sanitizeText(body.storyEn, 1500),
          sanitizeText(body.storyNe || body.storyEn, 1500),
          body.quoteEn ? sanitizeText(body.quoteEn, 300) : null,
          body.photoUrl || "/images/story-couple-1.jpg",
        ]
      );
      await logAuditEvent({ actorUserId: admin.id, actorRole: admin.role, action: "STORY_CREATED", targetType: "success_story", targetId: id });
      return NextResponse.json({ success: true, id });
    }

    if (body.kind === "banner") {
      const id = generateId("ban");
      await query(
        `INSERT INTO homepage_banners (id, title_en, title_ne, subtitle_en, subtitle_ne, cta_text_en, cta_text_ne, cta_url, image_url, is_active, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,1)`,
        [
          id,
          sanitizeText(body.titleEn, 200),
          sanitizeText(body.titleNe || body.titleEn, 200),
          sanitizeText(body.subtitleEn, 300),
          sanitizeText(body.subtitleNe || body.subtitleEn, 300),
          sanitizeText(body.ctaTextEn || "Explore", 60),
          sanitizeText(body.ctaTextNe || "खोज्नुहोस्", 60),
          body.ctaUrl || "/register",
          body.imageUrl || "/images/hero-nepali-wedding.jpg",
        ]
      );
      return NextResponse.json({ success: true, id });
    }

    return NextResponse.json({ error: "Unknown content kind" }, { status: 400 });
  } catch (err) {
    console.error("POST admin content error:", err);
    return NextResponse.json({ error: "Failed to create content" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getSessionUser();
    if (!admin || !hasAdminPermission(admin.role, "content.write")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (body.kind === "page") {
      await query(
        `UPDATE cms_pages
         SET title_en = $1, title_ne = $2, content_en = $3, content_ne = $4, updated_by = $5, updated_at = NOW()
         WHERE slug = $6`,
        [
          sanitizeText(body.titleEn, 200),
          sanitizeText(body.titleNe, 200),
          sanitizeText(body.contentEn, 10000),
          sanitizeText(body.contentNe, 10000),
          admin.id,
          body.slug,
        ]
      );
      await logAuditEvent({ actorUserId: admin.id, actorRole: admin.role, action: "CMS_PAGE_UPDATED", targetType: "cms_page", targetId: body.slug });
      return NextResponse.json({ success: true });
    }

    if (body.kind === "delete_faq") {
      await query("DELETE FROM faqs WHERE id = $1", [body.id]);
      return NextResponse.json({ success: true });
    }

    if (body.kind === "delete_story") {
      await query("DELETE FROM success_stories WHERE id = $1", [body.id]);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("PATCH admin content error:", err);
    return NextResponse.json({ error: "Failed to update content" }, { status: 500 });
  }
}
