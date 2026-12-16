import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { searchProfiles } from "@/lib/matching";

export async function GET(req: NextRequest) {
  try {
    const viewer = await getSessionUser();
    const sp = req.nextUrl.searchParams;

    const result = await searchProfiles(
      {
        gender: sp.get("gender") ?? undefined,
        minAge: sp.get("minAge") ? Number(sp.get("minAge")) : undefined,
        maxAge: sp.get("maxAge") ? Number(sp.get("maxAge")) : undefined,
        minHeight: sp.get("minHeight") ? Number(sp.get("minHeight")) : undefined,
        maxHeight: sp.get("maxHeight") ? Number(sp.get("maxHeight")) : undefined,
        province: sp.get("province") ?? undefined,
        district: sp.get("district") ?? undefined,
        religion: sp.get("religion") ?? undefined,
        community: sp.get("community") ?? undefined,
        maritalStatus: sp.get("maritalStatus") ?? undefined,
        motherTongue: sp.get("motherTongue") ?? undefined,
        education: sp.get("education") ?? undefined,
        profession: sp.get("profession") ?? undefined,
        diet: sp.get("diet") ?? undefined,
        verifiedOnly: sp.get("verifiedOnly") === "true",
        queryText: sp.get("q") ?? undefined,
        sort: (sp.get("sort") as "relevant" | "recent" | "verified") ?? "relevant",
        limit: sp.get("limit") ? Math.min(50, Number(sp.get("limit"))) : 24,
        offset: sp.get("offset") ? Number(sp.get("offset")) : 0,
      },
      viewer
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/profiles error:", err);
    return NextResponse.json({ error: "Failed to search profiles." }, { status: 500 });
  }
}
