import { query } from "@/db";
import { calculateAge } from "./nepal-data";
import type { AuthenticatedUser } from "./auth";

export interface PublicProfileCard {
  id: string;
  userId: string;
  profileCode: string;
  createdFor: string;
  fullName: string;
  gender: string;
  age: number;
  dateOfBirth: string;
  maritalStatus: string;
  heightCm: number;
  religion: string | null;
  community: string | null;
  motherTongue: string;
  province: string;
  district: string;
  city: string;
  bio: string | null;
  hobbies: string | null;
  diet: string | null;
  smoking: string | null;
  drinking: string | null;
  verificationStatus: string;
  isFeatured: boolean;
  photoUrl: string | null;
  photoLocked: boolean;
  highestDegree: string | null;
  fieldOfStudy: string | null;
  institution: string | null;
  profession: string | null;
  employmentSector: string | null;
  companyName: string | null;
  annualIncomeNpr: string | null;
  familyType: string | null;
  familyValues: string | null;
  fatherOccupation: string | null;
  motherOccupation: string | null;
  compatibilityScore?: number;
  compatibilityReasons?: string[];
  planCode?: string;
  createdAt: string;
}

export interface SearchFilters {
  gender?: string;
  minAge?: number;
  maxAge?: number;
  minHeight?: number;
  maxHeight?: number;
  province?: string;
  district?: string;
  religion?: string;
  community?: string;
  maritalStatus?: string;
  motherTongue?: string;
  education?: string;
  profession?: string;
  diet?: string;
  verifiedOnly?: boolean;
  queryText?: string;
  sort?: "relevant" | "recent" | "verified";
  limit?: number;
  offset?: number;
}

export interface ViewerPreferences {
  min_age: number;
  max_age: number;
  min_height_cm: number;
  max_height_cm: number;
  preferred_province: string | null;
  preferred_religion: string | null;
  preferred_community: string | null;
  preferred_mother_tongue: string | null;
  preferred_education: string | null;
  preferred_diet: string | null;
}

export function computeCompatibility(
  candidate: PublicProfileCard,
  prefs: ViewerPreferences | null
): { score: number; reasons: string[] } {
  let score = 58;
  const reasons: string[] = [];

  if (candidate.verificationStatus === "verified") {
    score += 12;
    reasons.push("Government ID verified");
  }

  if (!prefs) {
    return { score: Math.min(98, score + (candidate.isFeatured ? 10 : 5)), reasons };
  }

  if (candidate.age >= prefs.min_age && candidate.age <= prefs.max_age) {
    score += 10;
    reasons.push("Within preferred age range");
  }
  if (candidate.heightCm >= prefs.min_height_cm && candidate.heightCm <= prefs.max_height_cm) {
    score += 5;
  }
  if (
    prefs.preferred_province &&
    prefs.preferred_province !== "any" &&
    candidate.province.toLowerCase() === prefs.preferred_province.toLowerCase()
  ) {
    score += 8;
    reasons.push(`Located in ${candidate.province} Province`);
  }
  if (
    prefs.preferred_religion &&
    prefs.preferred_religion !== "any" &&
    candidate.religion?.toLowerCase() === prefs.preferred_religion.toLowerCase()
  ) {
    score += 5;
    reasons.push(`Shares ${candidate.religion} background`);
  }
  if (
    prefs.preferred_community &&
    prefs.preferred_community !== "any" &&
    candidate.community?.toLowerCase() === prefs.preferred_community.toLowerCase()
  ) {
    score += 5;
    reasons.push(`Same community (${candidate.community})`);
  }
  if (
    prefs.preferred_mother_tongue &&
    prefs.preferred_mother_tongue !== "any" &&
    candidate.motherTongue.toLowerCase() === prefs.preferred_mother_tongue.toLowerCase()
  ) {
    score += 4;
  }
  if (
    prefs.preferred_diet &&
    prefs.preferred_diet !== "any" &&
    candidate.diet === prefs.preferred_diet
  ) {
    score += 3;
  }

  return { score: Math.min(99, score), reasons };
}

export async function searchProfiles(
  filters: SearchFilters,
  viewer: AuthenticatedUser | null
): Promise<{ profiles: PublicProfileCard[]; total: number }> {
  const conditions: string[] = [
    "mp.is_draft = FALSE",
    "u.account_status = 'active'",
    "mp.profile_visibility <> 'hidden'",
  ];
  const params: unknown[] = [];
  let pIdx = 1;

  if (viewer?.profileId) {
    conditions.push(`mp.id <> $${pIdx++}`);
    params.push(viewer.profileId);

    conditions.push(
      `NOT EXISTS (
        SELECT 1 FROM blocked_users bu
        WHERE (bu.blocker_user_id = $${pIdx} AND bu.blocked_user_id = u.id)
           OR (bu.blocked_user_id = $${pIdx} AND bu.blocker_user_id = u.id)
      )`
    );
    params.push(viewer.id);
    pIdx++;
  }

  if (viewer?.verificationStatus !== "verified") {
    // Profiles set to verified_only are only visible to verified members
    if (viewer?.role === "member" || !viewer) {
      conditions.push(`(mp.profile_visibility = 'all_members' OR mp.user_id = $${pIdx++})`);
      params.push(viewer?.id ?? "__guest__");
    }
  }

  if (filters.gender && filters.gender !== "all") {
    conditions.push(`mp.gender = $${pIdx++}`);
    params.push(filters.gender);
  }
  if (filters.province && filters.province !== "all") {
    conditions.push(`mp.province = $${pIdx++}`);
    params.push(filters.province);
  }
  if (filters.district && filters.district !== "all") {
    conditions.push(`mp.district ILIKE $${pIdx++}`);
    params.push(`%${filters.district}%`);
  }
  if (filters.religion && filters.religion !== "all") {
    conditions.push(`mp.religion = $${pIdx++}`);
    params.push(filters.religion);
  }
  if (filters.community && filters.community !== "all") {
    conditions.push(`mp.community = $${pIdx++}`);
    params.push(filters.community);
  }
  if (filters.maritalStatus && filters.maritalStatus !== "all") {
    conditions.push(`mp.marital_status = $${pIdx++}`);
    params.push(filters.maritalStatus);
  }
  if (filters.motherTongue && filters.motherTongue !== "all") {
    conditions.push(`mp.mother_tongue = $${pIdx++}`);
    params.push(filters.motherTongue);
  }
  if (filters.diet && filters.diet !== "all") {
    conditions.push(`mp.diet = $${pIdx++}`);
    params.push(filters.diet);
  }
  if (filters.minHeight) {
    conditions.push(`mp.height_cm >= $${pIdx++}`);
    params.push(filters.minHeight);
  }
  if (filters.maxHeight) {
    conditions.push(`mp.height_cm <= $${pIdx++}`);
    params.push(filters.maxHeight);
  }
  if (filters.education && filters.education !== "all") {
    conditions.push(`ed.highest_degree ILIKE $${pIdx++}`);
    params.push(`%${filters.education}%`);
  }
  if (filters.profession && filters.profession !== "all") {
    conditions.push(`cd.profession ILIKE $${pIdx++}`);
    params.push(`%${filters.profession}%`);
  }
  if (filters.verifiedOnly || filters.sort === "verified") {
    conditions.push(`mp.verification_status = 'verified'`);
  }
  if (filters.queryText && filters.queryText.trim()) {
    const q = `%${filters.queryText.trim()}%`;
    conditions.push(
      `(mp.full_name ILIKE $${pIdx} OR mp.city ILIKE $${pIdx} OR mp.district ILIKE $${pIdx} OR cd.profession ILIKE $${pIdx} OR mp.community ILIKE $${pIdx} OR mp.profile_code ILIKE $${pIdx})`
    );
    params.push(q);
    pIdx++;
  }

  const whereClause = conditions.join(" AND ");

  const rawRows = await query<{
    id: string;
    user_id: string;
    profile_code: string;
    created_for: string;
    full_name: string;
    gender: string;
    date_of_birth: string;
    marital_status: string;
    height_cm: number;
    religion: string | null;
    community: string | null;
    mother_tongue: string;
    province: string;
    district: string;
    city: string;
    bio: string | null;
    hobbies: string | null;
    diet: string | null;
    smoking: string | null;
    drinking: string | null;
    photo_visibility: string;
    verification_status: string;
    is_featured: boolean;
    created_at: string;
    photo_url: string | null;
    highest_degree: string | null;
    field_of_study: string | null;
    institution: string | null;
    profession: string | null;
    employment_sector: string | null;
    company_name: string | null;
    annual_income_npr: string | null;
    income_private: boolean | null;
    family_type: string | null;
    family_values: string | null;
    father_occupation: string | null;
    mother_occupation: string | null;
    plan_code: string | null;
  }>(
    `SELECT mp.id, mp.user_id, mp.profile_code, mp.created_for, mp.full_name, mp.gender,
            mp.date_of_birth::text, mp.marital_status, mp.height_cm, mp.religion, mp.community,
            mp.mother_tongue, mp.province, mp.district, mp.city, mp.bio, mp.hobbies, mp.diet,
            mp.smoking, mp.drinking, mp.photo_visibility, mp.verification_status, mp.is_featured,
            mp.created_at::text,
            (SELECT pp.photo_url FROM profile_photos pp WHERE pp.profile_id = mp.id AND pp.moderation_status = 'approved' ORDER BY pp.is_primary DESC, pp.display_order ASC LIMIT 1) AS photo_url,
            ed.highest_degree, ed.field_of_study, ed.institution,
            cd.profession, cd.employment_sector, cd.company_name, cd.annual_income_npr, cd.income_private,
            fd.family_type, fd.family_values, fd.father_occupation, fd.mother_occupation,
            (SELECT pl.code FROM subscriptions s JOIN membership_plans pl ON pl.id = s.plan_id WHERE s.user_id = u.id AND s.status = 'active' AND s.expires_at > NOW() ORDER BY s.expires_at DESC LIMIT 1) AS plan_code
     FROM member_profiles mp
     JOIN users u ON u.id = mp.user_id
     LEFT JOIN education_details ed ON ed.profile_id = mp.id
     LEFT JOIN career_details cd ON cd.profile_id = mp.id
     LEFT JOIN family_details fd ON fd.profile_id = mp.id
     WHERE ${whereClause}
     ORDER BY mp.is_featured DESC, mp.created_at DESC`,
    params
  );

  // Load viewer's partner preferences & accepted connections for photo privacy and compatibility scoring
  let viewerPrefs: ViewerPreferences | null = null;
  const connectedIds = new Set<string>();

  if (viewer?.profileId) {
    const prefRes = await query<ViewerPreferences>(
      `SELECT min_age, max_age, min_height_cm, max_height_cm, preferred_province,
              preferred_religion, preferred_community, preferred_mother_tongue,
              preferred_education, preferred_diet
       FROM partner_preferences WHERE profile_id = $1`,
      [viewer.profileId]
    );
    viewerPrefs = prefRes.rows[0] ?? null;

    const connRes = await query<{ other_id: string }>(
      `SELECT CASE WHEN sender_profile_id = $1 THEN receiver_profile_id ELSE sender_profile_id END AS other_id
       FROM interests
       WHERE (sender_profile_id = $1 OR receiver_profile_id = $1) AND status = 'accepted'`,
      [viewer.profileId]
    );
    for (const c of connRes.rows) connectedIds.add(c.other_id);
  }

  let cards: PublicProfileCard[] = rawRows.rows
    .map((r) => {
      const age = calculateAge(r.date_of_birth);
      const isConnected = connectedIds.has(r.id);
      const isAdmin = viewer && viewer.role !== "member";
      let photoLocked = false;
      if (r.photo_visibility === "connected_only" && !isConnected && !isAdmin) {
        photoLocked = true;
      } else if (
        r.photo_visibility === "verified_only" &&
        viewer?.verificationStatus !== "verified" &&
        !isAdmin
      ) {
        photoLocked = true;
      }

      const card: PublicProfileCard = {
        id: r.id,
        userId: r.user_id,
        profileCode: r.profile_code,
        createdFor: r.created_for,
        fullName: r.full_name,
        gender: r.gender,
        age,
        dateOfBirth: r.date_of_birth,
        maritalStatus: r.marital_status,
        heightCm: r.height_cm,
        religion: r.religion,
        community: r.community,
        motherTongue: r.mother_tongue,
        province: r.province,
        district: r.district,
        city: r.city,
        bio: r.bio,
        hobbies: r.hobbies,
        diet: r.diet,
        smoking: r.smoking,
        drinking: r.drinking,
        verificationStatus: r.verification_status,
        isFeatured: r.is_featured,
        photoUrl: photoLocked ? null : r.photo_url,
        photoLocked,
        highestDegree: r.highest_degree,
        fieldOfStudy: r.field_of_study,
        institution: r.institution,
        profession: r.profession,
        employmentSector: r.employment_sector,
        companyName: r.company_name,
        annualIncomeNpr: r.income_private ? "Private" : r.annual_income_npr,
        familyType: r.family_type,
        familyValues: r.family_values,
        fatherOccupation: r.father_occupation,
        motherOccupation: r.mother_occupation,
        planCode: r.plan_code ?? "FREE",
        createdAt: r.created_at,
      };

      const comp = computeCompatibility(card, viewerPrefs);
      card.compatibilityScore = comp.score;
      card.compatibilityReasons = comp.reasons;
      return card;
    })
    .filter((card) => {
      if (filters.minAge && card.age < filters.minAge) return false;
      if (filters.maxAge && card.age > filters.maxAge) return false;
      return true;
    });

  if (filters.sort === "recent") {
    cards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else {
    cards.sort((a, b) => {
      const aElite = a.planCode === "ELITE" ? 10 : 0;
      const bElite = b.planCode === "ELITE" ? 10 : 0;
      return (b.compatibilityScore ?? 0) + bElite - ((a.compatibilityScore ?? 0) + aElite);
    });
  }

  const total = cards.length;
  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? 24;
  cards = cards.slice(offset, offset + limit);

  return { profiles: cards, total };
}
