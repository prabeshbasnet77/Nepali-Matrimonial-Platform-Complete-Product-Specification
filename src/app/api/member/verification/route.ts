import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { generateId, sanitizeText } from "@/lib/security";

const verSchema = z.object({
  documentType: z.enum(["citizenship", "passport", "national_id", "driving_license"]),
  documentNumberMasked: z.string().min(4).max(40),
  documentStoragePath: z.string().min(5),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.profileId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = verSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Provide document type, number, and uploaded file." }, { status: 400 });
    }

    const d = parsed.data;
    const verId = generateId("ver");
    await query(
      `INSERT INTO profile_verifications (id, profile_id, document_type, document_number_masked, document_storage_path, status)
       VALUES ($1,$2,$3,$4,$5,'pending')`,
      [verId, user.profileId, d.documentType, sanitizeText(d.documentNumberMasked, 40), d.documentStoragePath]
    );

    await query(
      "UPDATE member_profiles SET verification_status = 'pending', updated_at = NOW() WHERE id = $1",
      [user.profileId]
    );

    return NextResponse.json({ success: true, verificationId: verId });
  } catch (err) {
    console.error("POST /api/member/verification error:", err);
    return NextResponse.json({ error: "Verification submission failed." }, { status: 500 });
  }
}
