import { NextResponse } from "next/server";
import { query } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { calculateAge } from "@/lib/nepal-data";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rows = await query<{
      view_id: string;
      viewed_at: string;
      id: string;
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
      `SELECT pv.id AS view_id, pv.viewed_at::text,
              mp.id, mp.profile_code, mp.full_name, mp.date_of_birth::text,
              mp.city, mp.district, mp.province, mp.verification_status,
              cd.profession,
              (SELECT pp.photo_url FROM profile_photos pp WHERE pp.profile_id = mp.id ORDER BY pp.is_primary DESC LIMIT 1) AS photo_url
       FROM profile_views pv
       JOIN member_profiles mp ON mp.id = pv.viewer_profile_id
       LEFT JOIN career_details cd ON cd.profile_id = mp.id
       WHERE pv.viewed_profile_id = $1
       ORDER BY pv.viewed_at DESC
       LIMIT 30`,
      [user.profileId]
    );

    return NextResponse.json({
      visitors: rows.rows.map((r) => ({ ...r, age: calculateAge(r.date_of_birth) })),
    });
  } catch (err) {
    console.error("GET visitors error:", err);
    return NextResponse.json({ error: "Failed to load profile visitors" }, { status: 500 });
  }
}
