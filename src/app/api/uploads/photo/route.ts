import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security";
import { saveProfilePhotoFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`upload-photo:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Upload rate limit reached." }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const saved = await saveProfilePhotoFile(file);
    return NextResponse.json({ success: true, url: saved.publicUrl });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
