import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { z } from "zod";
import { generateId, sanitizeText } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const type = req.nextUrl.searchParams.get("type") ?? "all";
    const slug = req.nextUrl.searchParams.get("slug");

    if (slug) {
      const page = await queryOne("SELECT * FROM cms_pages WHERE slug = $1", [slug]);
      return NextResponse.json({ page });
    }

    const [plans, stories, faqs, banners, settingsRows] = await Promise.all([
      type === "all" || type === "plans"
        ? query("SELECT * FROM membership_plans WHERE is_active = TRUE ORDER BY price_npr ASC")
        : Promise.resolve({ rows: [] }),
      type === "all" || type === "stories"
        ? query("SELECT * FROM success_stories WHERE is_published = TRUE ORDER BY created_at DESC")
        : Promise.resolve({ rows: [] }),
      type === "all" || type === "faqs"
        ? query("SELECT * FROM faqs WHERE is_published = TRUE ORDER BY sort_order ASC")
        : Promise.resolve({ rows: [] }),
      type === "all" || type === "banners"
        ? query("SELECT * FROM homepage_banners WHERE is_active = TRUE ORDER BY sort_order ASC")
        : Promise.resolve({ rows: [] }),
      type === "all" || type === "settings"
        ? query<{ key: string; value: string }>(
            "SELECT key, value FROM platform_settings WHERE key IN ('site_name','support_email','support_phone','bank_transfer_details')"
          )
        : Promise.resolve({ rows: [] }),
    ]);

    const settings: Record<string, string> = {};
    for (const r of settingsRows.rows) settings[r.key] = r.value;

    return NextResponse.json({
      plans: plans.rows,
      stories: stories.rows,
      faqs: faqs.rows,
      banners: banners.rows,
      settings,
    });
  } catch (err) {
    console.error("GET /api/content error:", err);
    return NextResponse.json({ error: "Failed to load content." }, { status: 500 });
  }
}

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  subject: z.string().min(3).max(200),
  message: z.string().min(10).max(3000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please complete all required fields." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    await query(
      `INSERT INTO contact_inquiries (id, name, email, phone, subject, message)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        generateId("inq"),
        sanitizeText(d.name, 120),
        d.email.trim().toLowerCase(),
        d.phone ? sanitizeText(d.phone, 30) : null,
        sanitizeText(d.subject, 200),
        sanitizeText(d.message, 3000),
      ]
    );

    return NextResponse.json({ success: true, message: "Thank you. Our team in Kathmandu will respond shortly." });
  } catch (err) {
    console.error("POST /api/content error:", err);
    return NextResponse.json({ error: "Failed to submit inquiry." }, { status: 500 });
  }
}
