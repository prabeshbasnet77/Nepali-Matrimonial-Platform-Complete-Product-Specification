import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId } from "@/lib/security";
import { calculateAge } from "@/lib/nepal-data";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rows = await query<{
      shortlist_id: string;
      note: string | null;
      created_at: string;
      id: string;
      profile_code: string;
      full_name: string;
      date_of_birth: string;
      height_cm: number;
      city: string;
      district: string;
      province: string;
      verification_status: string;
      profession: string | null;
      photo_url: string | null;
    }>(
      `SELECT sh.id AS shortlist_id, sh.note, sh.created_at::text,
              mp.id, mp.profile_code, mp.full_name, mp.date_of_birth::text, mp.height_cm,
              mp.city, mp.district, mp.province, mp.verification_status,
              cd.profession,
              (SELECT pp.photo_url FROM profile_photos pp WHERE pp.profile_id = mp.id ORDER BY pp.is_primary DESC LIMIT 1) AS photo_url
       FROM shortlists sh
       JOIN member_profiles mp ON mp.id = sh.shortlisted_profile_id
       LEFT JOIN career_details cd ON cd.profile_id = mp.id
       WHERE sh.profile_id = $1
       ORDER BY sh.created_at DESC`,
      [user.profileId]
    );

    return NextResponse.json({
      items: rows.rows.map((r) => ({ ...r, age: calculateAge(r.date_of_birth) })),
    });
  } catch (err) {
    console.error("GET shortlists error:", err);
    return NextResponse.json({ error: "Failed to load shortlists" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

    const body = await req.json();
    const targetId = String(body.targetProfileId ?? "");
    if (!targetId || targetId === user.profileId) {
      return NextResponse.json({ error: "Invalid profile target." }, { status: 400 });
    }

    const existing = await queryOne<{ id: string }>(
      "SELECT id FROM shortlists WHERE profile_id = $1 AND shortlisted_profile_id = $2",
      [user.profileId, targetId]
    );

    if (existing) {
      await query("DELETE FROM shortlists WHERE id = $1", [existing.id]);
      return NextResponse.json({ shortlisted: false });
    }

    await query(
      "INSERT INTO shortlists (id, profile_id, shortlisted_profile_id, note) VALUES ($1,$2,$3,$4)",
      [generateId("sh"), user.profileId, targetId, body.note ?? null]
    );
    return NextResponse.json({ shortlisted: true });
  } catch (err) {
    console.error("POST shortlists error:", err);
    return NextResponse.json({ error: "Failed to update shortlist" }, { status: 500 });
  }
}
