import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [profile, family, education, career, preferences, photos, verification] = await Promise.all([
      queryOne("SELECT *, date_of_birth::text FROM member_profiles WHERE id = $1", [user.profileId]),
      queryOne("SELECT * FROM family_details WHERE profile_id = $1", [user.profileId]),
      queryOne("SELECT * FROM education_details WHERE profile_id = $1", [user.profileId]),
      queryOne("SELECT * FROM career_details WHERE profile_id = $1", [user.profileId]),
      queryOne("SELECT * FROM partner_preferences WHERE profile_id = $1", [user.profileId]),
      query("SELECT * FROM profile_photos WHERE profile_id = $1 ORDER BY is_primary DESC, display_order ASC", [
        user.profileId,
      ]),
      queryOne(
        "SELECT id, document_type, document_number_masked, status, reviewer_notes, created_at::text FROM profile_verifications WHERE profile_id = $1 ORDER BY created_at DESC LIMIT 1",
        [user.profileId]
      ),
    ]);

    return NextResponse.json({
      user,
      profile,
      family,
      education,
      career,
      preferences,
      photos: photos.rows,
      verification,
    });
  } catch (err) {
    console.error("GET /api/member/profile error:", err);
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const p = body.profile ?? {};
    const f = body.family ?? {};
    const e = body.education ?? {};
    const c = body.career ?? {};
    const pr = body.preferences ?? {};

    // Compute profile completion score
    const checks = [
      p.full_name,
      p.province,
      p.district,
      p.city,
      p.bio,
      e.highest_degree,
      c.profession,
      f.father_occupation || f.mother_occupation,
      pr.partner_expectations,
    ];
    const filled = checks.filter((v) => typeof v === "string" && v.trim().length > 0).length;
    const photoRes = await queryOne<{ cnt: string }>(
      "SELECT COUNT(*)::text AS cnt FROM profile_photos WHERE profile_id = $1",
      [user.profileId]
    );
    const hasPhoto = Number(photoRes?.cnt ?? 0) > 0 || Boolean(body.newPhotoUrl);
    const completion = Math.min(100, Math.round((filled / checks.length) * 85) + (hasPhoto ? 15 : 0));

    await query(
      `UPDATE member_profiles
       SET full_name = COALESCE($1, full_name),
           marital_status = COALESCE($2, marital_status),
           height_cm = COALESCE($3, height_cm),
           religion = COALESCE($4, religion),
           community = $5,
           mother_tongue = COALESCE($6, mother_tongue),
           province = COALESCE($7, province),
           district = COALESCE($8, district),
           city = COALESCE($9, city),
           bio = $10,
           hobbies = $11,
           diet = COALESCE($12, diet),
           smoking = COALESCE($13, smoking),
           drinking = COALESCE($14, drinking),
           is_draft = FALSE,
           profile_completion = $15,
           updated_at = NOW()
       WHERE id = $16`,
      [
        p.full_name ? sanitizeText(p.full_name, 120) : null,
        p.marital_status ?? null,
        p.height_cm ? Number(p.height_cm) : null,
        p.religion ?? null,
        p.community ? sanitizeText(p.community, 60) : null,
        p.mother_tongue ?? null,
        p.province ?? null,
        p.district ?? null,
        p.city ? sanitizeText(p.city, 80) : null,
        p.bio ? sanitizeText(p.bio, 1500) : null,
        p.hobbies ? sanitizeText(p.hobbies, 400) : null,
        p.diet ?? null,
        p.smoking ?? null,
        p.drinking ?? null,
        completion,
        user.profileId,
      ]
    );

    await query(
      `UPDATE family_details
       SET family_type = COALESCE($1, family_type),
           family_values = COALESCE($2, family_values),
           father_occupation = $3,
           mother_occupation = $4,
           brothers_count = COALESCE($5, brothers_count),
           sisters_count = COALESCE($6, sisters_count),
           family_about = $7,
           updated_at = NOW()
       WHERE profile_id = $8`,
      [
        f.family_type ?? null,
        f.family_values ?? null,
        f.father_occupation ? sanitizeText(f.father_occupation, 120) : null,
        f.mother_occupation ? sanitizeText(f.mother_occupation, 120) : null,
        f.brothers_count !== undefined ? Number(f.brothers_count) : null,
        f.sisters_count !== undefined ? Number(f.sisters_count) : null,
        f.family_about ? sanitizeText(f.family_about, 1000) : null,
        user.profileId,
      ]
    );

    await query(
      `UPDATE education_details
       SET highest_degree = COALESCE($1, highest_degree),
           field_of_study = $2,
           institution = $3,
           updated_at = NOW()
       WHERE profile_id = $4`,
      [
        e.highest_degree ?? null,
        e.field_of_study ? sanitizeText(e.field_of_study, 120) : null,
        e.institution ? sanitizeText(e.institution, 150) : null,
        user.profileId,
      ]
    );

    await query(
      `UPDATE career_details
       SET employment_sector = COALESCE($1, employment_sector),
           profession = COALESCE($2, profession),
           company_name = $3,
           annual_income_npr = $4,
           income_private = COALESCE($5, income_private),
           updated_at = NOW()
       WHERE profile_id = $6`,
      [
        c.employment_sector ?? null,
        c.profession ?? null,
        c.company_name ? sanitizeText(c.company_name, 120) : null,
        c.annual_income_npr ?? null,
        typeof c.income_private === "boolean" ? c.income_private : null,
        user.profileId,
      ]
    );

    await query(
      `UPDATE partner_preferences
       SET min_age = COALESCE($1, min_age),
           max_age = COALESCE($2, max_age),
           preferred_province = COALESCE($3, preferred_province),
           preferred_religion = COALESCE($4, preferred_religion),
           preferred_community = COALESCE($5, preferred_community),
           partner_expectations = $6,
           updated_at = NOW()
       WHERE profile_id = $7`,
      [
        pr.min_age ? Number(pr.min_age) : null,
        pr.max_age ? Number(pr.max_age) : null,
        pr.preferred_province ?? null,
        pr.preferred_religion ?? null,
        pr.preferred_community ?? null,
        pr.partner_expectations ? sanitizeText(pr.partner_expectations, 1000) : null,
        user.profileId,
      ]
    );

    if (typeof body.newPhotoUrl === "string" && body.newPhotoUrl.trim()) {
      await query("UPDATE profile_photos SET is_primary = FALSE WHERE profile_id = $1", [
        user.profileId,
      ]);
      await query(
        `INSERT INTO profile_photos (id, profile_id, photo_url, is_primary, display_order, moderation_status)
         VALUES ($1,$2,$3,TRUE,1,'approved')`,
        [generateId("pho"), user.profileId, body.newPhotoUrl.trim()]
      );
    }

    return NextResponse.json({ success: true, profileCompletion: completion });
  } catch (err) {
    console.error("PUT /api/member/profile error:", err);
    return NextResponse.json({ error: "Failed to save profile changes." }, { status: 500 });
  }
}
