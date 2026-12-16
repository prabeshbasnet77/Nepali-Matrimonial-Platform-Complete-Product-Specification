import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { calculateAge } from "@/lib/nepal-data";
import { generateId } from "@/lib/security";
import { computeCompatibility, ViewerPreferences } from "@/lib/matching";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const viewer = await getSessionUser();

    const profile = await queryOne<{
      id: string;
      user_id: string;
      profile_code: string;
      created_for: string;
      full_name: string;
      gender: string;
      date_of_birth: string;
      marital_status: string;
      height_cm: number;
      weight_kg: number | null;
      religion: string | null;
      community: string | null;
      gotra: string | null;
      mother_tongue: string;
      province: string;
      district: string;
      city: string;
      country: string;
      current_residence: string | null;
      bio: string | null;
      hobbies: string | null;
      diet: string | null;
      smoking: string | null;
      drinking: string | null;
      manglik: string | null;
      profile_visibility: string;
      photo_visibility: string;
      contact_visibility: string;
      verification_status: string;
      is_featured: boolean;
      is_draft: boolean;
      views_count: number;
      created_at: string;
      email: string;
      phone: string | null;
      account_status: string;
    }>(
      `SELECT mp.*, mp.date_of_birth::text, mp.created_at::text, u.email, u.phone, u.account_status
       FROM member_profiles mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.id = $1 OR mp.profile_code = $1 LIMIT 1`,
      [id]
    );

    if (!profile || profile.account_status !== "active") {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const isOwner = viewer?.id === profile.user_id;
    const isAdmin = viewer && viewer.role !== "member";

    if (profile.is_draft && !isOwner && !isAdmin) {
      return NextResponse.json({ error: "Profile not available." }, { status: 404 });
    }

    if (profile.profile_visibility === "hidden" && !isOwner && !isAdmin) {
      return NextResponse.json({ error: "This profile is hidden by the member." }, { status: 403 });
    }

    if (viewer && !isOwner && !isAdmin) {
      const blocked = await queryOne<{ id: string }>(
        `SELECT id FROM blocked_users
         WHERE (blocker_user_id = $1 AND blocked_user_id = $2)
            OR (blocker_user_id = $2 AND blocked_user_id = $1)
         LIMIT 1`,
        [viewer.id, profile.user_id]
      );
      if (blocked) {
        return NextResponse.json({ error: "Profile unavailable." }, { status: 403 });
      }
    }

    const [edu, car, fam, pref, photosRes, interestRow, shortlistRow] = await Promise.all([
      queryOne("SELECT * FROM education_details WHERE profile_id = $1", [profile.id]),
      queryOne("SELECT * FROM career_details WHERE profile_id = $1", [profile.id]),
      queryOne("SELECT * FROM family_details WHERE profile_id = $1", [profile.id]),
      queryOne("SELECT * FROM partner_preferences WHERE profile_id = $1", [profile.id]),
      query<{ id: string; photo_url: string; is_primary: boolean }>(
        "SELECT id, photo_url, is_primary FROM profile_photos WHERE profile_id = $1 AND moderation_status = 'approved' ORDER BY is_primary DESC, display_order ASC",
        [profile.id]
      ),
      viewer?.profileId && !isOwner
        ? queryOne<{ id: string; status: string; sender_profile_id: string }>(
            `SELECT id, status, sender_profile_id FROM interests
             WHERE (sender_profile_id = $1 AND receiver_profile_id = $2)
                OR (sender_profile_id = $2 AND receiver_profile_id = $1)
             LIMIT 1`,
            [viewer.profileId, profile.id]
          )
        : Promise.resolve(null),
      viewer?.profileId && !isOwner
        ? queryOne<{ id: string }>(
            "SELECT id FROM shortlists WHERE profile_id = $1 AND shortlisted_profile_id = $2 LIMIT 1",
            [viewer.profileId, profile.id]
          )
        : Promise.resolve(null),
    ]);

    const isConnected = interestRow?.status === "accepted";

    // Photo privacy
    let photosLocked = false;
    if (!isOwner && !isAdmin) {
      if (profile.photo_visibility === "connected_only" && !isConnected) photosLocked = true;
      if (profile.photo_visibility === "verified_only" && viewer?.verificationStatus !== "verified") {
        photosLocked = true;
      }
    }

    // Contact privacy: NEVER expose private phone/email unless explicitly authorized
    let canViewContact = false;
    if (isOwner || isAdmin) {
      canViewContact = true;
    } else if (profile.contact_visibility === "accepted_interests" && isConnected) {
      canViewContact = true;
    } else if (
      profile.contact_visibility === "premium_only" &&
      isConnected &&
      (viewer?.planCode === "PREMIUM" || viewer?.planCode === "ELITE")
    ) {
      canViewContact = true;
    }

    // Record view if signed-in member viewing another profile
    if (viewer?.profileId && !isOwner) {
      await query(
        `INSERT INTO profile_views (id, viewer_profile_id, viewed_profile_id)
         VALUES ($1, $2, $3)`,
        [generateId("pv"), viewer.profileId, profile.id]
      ).catch(() => {});
      await query("UPDATE member_profiles SET views_count = views_count + 1 WHERE id = $1", [
        profile.id,
      ]).catch(() => {});
    }

    // Compatibility calculation
    let viewerPrefs: ViewerPreferences | null = null;
    if (viewer?.profileId && !isOwner) {
      viewerPrefs = await queryOne<ViewerPreferences>(
        `SELECT min_age, max_age, min_height_cm, max_height_cm, preferred_province,
                preferred_religion, preferred_community, preferred_mother_tongue,
                preferred_education, preferred_diet
         FROM partner_preferences WHERE profile_id = $1`,
        [viewer.profileId]
      );
    }

    const age = calculateAge(profile.date_of_birth);
    const comp = computeCompatibility(
      {
        id: profile.id,
        userId: profile.user_id,
        profileCode: profile.profile_code,
        createdFor: profile.created_for,
        fullName: profile.full_name,
        gender: profile.gender,
        age,
        dateOfBirth: profile.date_of_birth,
        maritalStatus: profile.marital_status,
        heightCm: profile.height_cm,
        religion: profile.religion,
        community: profile.community,
        motherTongue: profile.mother_tongue,
        province: profile.province,
        district: profile.district,
        city: profile.city,
        bio: profile.bio,
        hobbies: profile.hobbies,
        diet: profile.diet,
        smoking: profile.smoking,
        drinking: profile.drinking,
        verificationStatus: profile.verification_status,
        isFeatured: profile.is_featured,
        photoUrl: photosRes.rows[0]?.photo_url ?? null,
        photoLocked: photosLocked,
        highestDegree: (edu?.highest_degree as string) ?? null,
        fieldOfStudy: (edu?.field_of_study as string) ?? null,
        institution: (edu?.institution as string) ?? null,
        profession: (car?.profession as string) ?? null,
        employmentSector: (car?.employment_sector as string) ?? null,
        companyName: (car?.company_name as string) ?? null,
        annualIncomeNpr: (car?.annual_income_npr as string) ?? null,
        familyType: (fam?.family_type as string) ?? null,
        familyValues: (fam?.family_values as string) ?? null,
        fatherOccupation: (fam?.father_occupation as string) ?? null,
        motherOccupation: (fam?.mother_occupation as string) ?? null,
        createdAt: profile.created_at,
      },
      viewerPrefs
    );

    return NextResponse.json({
      profile: {
        id: profile.id,
        userId: profile.user_id,
        profileCode: profile.profile_code,
        createdFor: profile.created_for,
        fullName: profile.full_name,
        gender: profile.gender,
        age,
        dateOfBirth: isOwner || isAdmin ? profile.date_of_birth : undefined,
        maritalStatus: profile.marital_status,
        heightCm: profile.height_cm,
        religion: profile.religion,
        community: profile.community,
        gotra: profile.gotra,
        motherTongue: profile.mother_tongue,
        province: profile.province,
        district: profile.district,
        city: profile.city,
        country: profile.country,
        bio: profile.bio,
        hobbies: profile.hobbies,
        diet: profile.diet,
        smoking: profile.smoking,
        drinking: profile.drinking,
        manglik: profile.manglik,
        verificationStatus: profile.verification_status,
        isFeatured: profile.is_featured,
        viewsCount: profile.views_count,
        photoVisibility: profile.photo_visibility,
        contactVisibility: profile.contact_visibility,
        photosLocked,
        photos: photosLocked ? [] : photosRes.rows,
        education: edu,
        career: car
          ? {
              ...car,
              annual_income_npr: car.income_private && !isOwner ? "Private" : car.annual_income_npr,
            }
          : null,
        family: fam,
        partnerPreferences: pref,
        contactInfo: canViewContact ? { email: profile.email, phone: profile.phone } : null,
        compatibilityScore: comp.score,
        compatibilityReasons: comp.reasons,
      },
      viewerState: {
        isOwner,
        isShortlisted: Boolean(shortlistRow),
        interest: interestRow,
      },
    });
  } catch (err) {
    console.error("GET /api/profiles/[id] error:", err);
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}
