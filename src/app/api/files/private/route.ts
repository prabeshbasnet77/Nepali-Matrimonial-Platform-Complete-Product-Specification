import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hasAdminPermission } from "@/lib/auth";
import { queryOne } from "@/db";
import { readPrivateDocumentFile } from "@/lib/storage";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const docPath = req.nextUrl.searchParams.get("path");
    if (!docPath) {
      return NextResponse.json({ error: "Document path missing" }, { status: 400 });
    }

    const isAdminAllowed =
      hasAdminPermission(user.role, "verifications.read") ||
      hasAdminPermission(user.role, "payments.read");

    if (!isAdminAllowed) {
      // Check ownership of verification doc or payment receipt
      const verOwner = await queryOne<{ user_id: string }>(
        `SELECT mp.user_id FROM profile_verifications pv
         JOIN member_profiles mp ON mp.id = pv.profile_id
         WHERE pv.document_storage_path = $1 OR pv.selfie_storage_path = $1 LIMIT 1`,
        [docPath]
      );
      const payOwner = await queryOne<{ user_id: string }>(
        `SELECT user_id FROM payments WHERE receipt_storage_path = $1 LIMIT 1`,
        [docPath]
      );

      if (verOwner?.user_id !== user.id && payOwner?.user_id !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const file = readPrivateDocumentFile(docPath);
    if (!file) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("Private file error:", err);
    return NextResponse.json({ error: "Unable to read document" }, { status: 500 });
  }
}
