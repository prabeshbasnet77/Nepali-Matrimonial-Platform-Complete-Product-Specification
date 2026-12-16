import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const ALLOWED_DOC_MIME = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["application/pdf", ".pdf"],
]);

export interface StoredFileResult {
  relativePath: string;
  publicUrl?: string;
  sizeBytes: number;
  mimeType: string;
}

export async function saveProfilePhotoFile(file: File): Promise<StoredFileResult> {
  const ext = ALLOWED_IMAGE_MIME.get(file.type);
  if (!ext) {
    throw new Error("Only JPG, PNG, or WebP images are permitted for profile photos.");
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error("Photo must be between 1 byte and 5 MB.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const dir = path.join(process.cwd(), "public", "uploads", "profiles");
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${Date.now()}_${crypto.randomBytes(8).toString("hex")}${ext}`;
  const fullPath = path.join(dir, filename);
  fs.writeFileSync(fullPath, buffer);
  return {
    relativePath: `public/uploads/profiles/${filename}`,
    publicUrl: `/uploads/profiles/${filename}`,
    sizeBytes: buffer.length,
    mimeType: file.type,
  };
}

export async function savePrivateDocumentFile(
  file: File,
  folder: "verifications" | "receipts"
): Promise<StoredFileResult> {
  const ext = ALLOWED_DOC_MIME.get(file.type);
  if (!ext) {
    throw new Error("Only JPG, PNG, WebP, or PDF documents are permitted.");
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error("Document must be between 1 byte and 5 MB.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const dir = path.join(process.cwd(), "storage", "private", folder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${Date.now()}_${crypto.randomBytes(10).toString("hex")}${ext}`;
  const fullPath = path.join(dir, filename);
  fs.writeFileSync(fullPath, buffer);
  return {
    relativePath: `${folder}/${filename}`,
    sizeBytes: buffer.length,
    mimeType: file.type,
  };
}

export function readPrivateDocumentFile(relativePath: string): {
  buffer: Buffer;
  mimeType: string;
} | null {
  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, "");
  if (!normalized.startsWith("verifications") && !normalized.startsWith("receipts")) {
    return null;
  }
  const fullPath = path.join(process.cwd(), "storage", "private", normalized);
  if (!fs.existsSync(fullPath)) return null;
  const ext = path.extname(fullPath).toLowerCase();
  const mimeType =
    ext === ".pdf"
      ? "application/pdf"
      : ext === ".png"
      ? "image/png"
      : ext === ".webp"
      ? "image/webp"
      : "image/jpeg";
  return { buffer: fs.readFileSync(fullPath), mimeType };
}
