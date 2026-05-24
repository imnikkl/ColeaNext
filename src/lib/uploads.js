import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { existsSync } from "fs";
import { nanoid } from "nanoid";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function saveImage(file) {
  if (!file || typeof file === "string") return null;
  if (!ALLOWED.has(file.type)) {
    throw new Error("Format imagine acceptat: JPG, PNG, WebP.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Imaginea depășește 5MB.");
  }

  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }

  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const filename = `${nanoid(12)}.${ext}`;
  const filePath = path.join(UPLOAD_DIR, filename);

  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, bytes);

  return `/uploads/${filename}`;
}

export async function removeImage(urlPath) {
  if (!urlPath || !urlPath.startsWith("/uploads/")) return;
  const filename = urlPath.replace("/uploads/", "");
  const filePath = path.join(UPLOAD_DIR, filename);
  if (existsSync(filePath)) {
    try {
      await unlink(filePath);
    } catch {}
  }
}
