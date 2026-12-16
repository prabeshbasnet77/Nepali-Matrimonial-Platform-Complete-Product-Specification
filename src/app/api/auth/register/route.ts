import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/db";
import { checkRateLimit, generateId, hashPassword, sanitizeText, sha256 } from "@/lib/security";
import { setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  password: z.string().min(8),
  createdFor: z.enum(["self", "son", "daughter", "brother", "sister", "relative", "friend"]).default("self"),
  fullName: z.string().min(2).max(120),
  gender: z.enum(["male", "female", "other"]),
  dateOfBirth: z.string().min(8),
  maritalStatus: z.enum(["never_married", "divorced", "widowed", "awaiting_divorce"]).default("never_married"),
  heightCm: z.number().int().min(120).max(230),
  religion: z.string().optional(),
  community: z.string().optional(),
  motherTongue: z.string().default("Nepali"),
  province: z.string().min(2),
  district: z.string().min(2),
  city: z.string().min(2),
  highestDegree: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  institution: z.string().optional(),
  profession: z.string().optional(),
  employmentSector: z.string().optional(),
  annualIncomeNpr: z.string().optional(),
  familyType: z.string().optional(),
  familyValues: z.string().optional(),
  fatherOccupation: z.string().optional(),
  motherOccupation: z.string().optional(),
  bio: z.string().optional(),
  preferredMinAge: z.number().int().min(18).max(80).optional(),
  preferredMaxAge: z.number().int().min(18).max(80).optional(),
  preferredProvince: z.string().optional(),
  partnerExpectations: z.string().optional(),
  photoUrl: z.string().optional(),
  isDraft: z.boolean().optional(),
  registrationStep: z.number().int().min(1).max(6).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded. Please wait a minute." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const emailLower = d.email.trim().toLowerCase();
    const phoneClean = d.phone.trim();

    const existing = await queryOne<{ id: string }>(
      "SELECT id FROM users WHERE LOWER(email) = $1 OR phone = $2 LIMIT 1",
      [emailLower, phoneClean]
    );
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or mobile number already exists." },
        { status: 409 }
      );
    }

    // Legal age check (20+ for Nepal)
    const dobDate = new Date(d.dateOfBirth);
    const age = Math.floor((Date.now() - dobDate.getTime()) / (365.25 * 24 * 3600 * 1000));
    if (Number.isNaN(age) || age < 20) {
      return NextResponse.json(
        { error: "Members must be at least 20 years old in accordance with Nepali marriage law." },
        { status: 400 }
      );
    }

    const userId = generateId("usr");
    const profileId = generateId("prof");
    const profileCode = `SM-${Math.floor(2000 + Math.random() * 7999)}`;

    await query(
      `INSERT INTO users (id, email, phone, password_hash, role, account_status, email_verified, phone_verified)
       VALUES ($1,$2,$3,$4,'member','active',FALSE,FALSE)`,
      [userId, emailLower, phoneClean, hashPassword(d.password)]
    );

    const completion = d.isDraft ? Math.min(80, (d.registrationStep ?? 2) * 15) : 90;

    await query(
      `INSERT INTO member_profiles (
        id, user_id, profile_code, created_for, full_name, gender, date_of_birth, marital_status,
        height_cm, religion, community, mother_tongue, province, district, city, bio,
        is_draft, registration_step, profile_completion
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
      [
        profileId,
        userId,
        profileCode,
        d.createdFor,
        sanitizeText(d.fullName, 120),
        d.gender,
        d.dateOfBirth,
        d.maritalStatus,
        d.heightCm,
        d.religion ? sanitizeText(d.religion, 60) : "Hindu",
        d.community ? sanitizeText(d.community, 60) : null,
        sanitizeText(d.motherTongue, 60),
        sanitizeText(d.province, 60),
        sanitizeText(d.district, 60),
        sanitizeText(d.city, 80),
        d.bio ? sanitizeText(d.bio, 1200) : null,
        Boolean(d.isDraft),
        d.registrationStep ?? 6,
        completion,
      ]
    );

    await query(
      `INSERT INTO education_details (id, profile_id, highest_degree, field_of_study, institution)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        generateId("edu"),
        profileId,
        sanitizeText(d.highestDegree ?? "Bachelor's Degree", 100),
        d.fieldOfStudy ? sanitizeText(d.fieldOfStudy, 120) : null,
        d.institution ? sanitizeText(d.institution, 150) : null,
      ]
    );

    await query(
      `INSERT INTO career_details (id, profile_id, employment_sector, profession, annual_income_npr)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        generateId("car"),
        profileId,
        d.employmentSector ?? "private",
        sanitizeText(d.profession ?? "Other Professional", 120),
        d.annualIncomeNpr ? sanitizeText(d.annualIncomeNpr, 80) : null,
      ]
    );

    await query(
      `INSERT INTO family_details (id, profile_id, family_type, family_values, father_occupation, mother_occupation)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        generateId("fam"),
        profileId,
        d.familyType ?? "nuclear",
        d.familyValues ?? "moderate",
        d.fatherOccupation ? sanitizeText(d.fatherOccupation, 120) : null,
        d.motherOccupation ? sanitizeText(d.motherOccupation, 120) : null,
      ]
    );

    await query(
      `INSERT INTO partner_preferences (id, profile_id, min_age, max_age, preferred_province, partner_expectations)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        generateId("pref"),
        profileId,
        d.preferredMinAge ?? 22,
        d.preferredMaxAge ?? 34,
        d.preferredProvince ?? "any",
        d.partnerExpectations ? sanitizeText(d.partnerExpectations, 1000) : null,
      ]
    );

    if (d.photoUrl) {
      await query(
        `INSERT INTO profile_photos (id, profile_id, photo_url, is_primary, display_order, moderation_status)
         VALUES ($1,$2,$3,TRUE,1,'approved')`,
        [generateId("pho"), profileId, d.photoUrl]
      );
    }

    // Assign default FREE plan subscription
    await query(
      `INSERT INTO subscriptions (id, user_id, plan_id, status, starts_at, expires_at)
       VALUES ($1,$2,'plan_free','active',NOW(), NOW() + INTERVAL '365 days')`,
      [generateId("sub"), userId]
    );

    // Issue Email verification token & Mobile OTP
    const emailToken = generateId("emv");
    await query(
      `INSERT INTO email_verifications (id, user_id, token_hash, expires_at)
       VALUES ($1,$2,$3, NOW() + INTERVAL '24 hours')`,
      [generateId("ev"), userId, sha256(emailToken)]
    );

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await query(
      `INSERT INTO otp_codes (id, user_id, target, purpose, code_hash, expires_at)
       VALUES ($1,$2,$3,'phone_verification',$4, NOW() + INTERVAL '15 minutes')`,
      [generateId("otp"), userId, phoneClean, sha256(otpCode)]
    );

    await query(
      `INSERT INTO notifications (id, user_id, type, title, title_ne, body, body_ne, link_url)
       VALUES ($1,$2,'system','Welcome to Sajilo Milan','सजिलो मिलनमा स्वागत छ','Complete verification in your profile to earn the Verified badge.','प्रमाणित ब्याज पाउन कृपया प्रोफाइल प्रमाणित गर्नुहोस्।','/dashboard/profile')`,
      [generateId("not"), userId]
    );

    await setSessionCookie(userId, "member");

    return NextResponse.json({
      success: true,
      userId,
      profileId,
      profileCode,
      // Included strictly in non-production / sandbox when SMS/SMTP keys are not configured
      sandboxPreview:
        !process.env.SMS_API_KEY
          ? { otpCode, emailVerifyToken: emailToken }
          : undefined,
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
