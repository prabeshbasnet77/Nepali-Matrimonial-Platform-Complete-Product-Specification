import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/security";
import { savePrivateDocumentFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const rl = checkRateLimit(`upload-doc:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many document uploads." }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder = folderRaw === "receipts" ? "receipts" : "verifications";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No document file provided." }, { status: 400 });
    }

    const saved = await savePrivateDocumentFile(file, folder);
    return NextResponse.json({ success: true, storagePath: saved.relativePath });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Document upload failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
