import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { put } from "@vercel/blob";
import { extensionForMime } from "@/lib/media/validation";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export function mediaStorageMode(): "blob" | "local" {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return "blob";
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is required for media uploads in production",
    );
  }
  return "local";
}

export async function persistMediaFile(
  payload: Buffer,
  mime: string,
): Promise<{ url: string; mime: string }> {
  const ext = extensionForMime(mime);
  const name = `cms/${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;

  if (mediaStorageMode() === "blob") {
    const blob = await put(name, payload, {
      access: "public",
      contentType: mime,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return { url: blob.url, mime };
  }

  await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const fileName = name.replace(/^cms\//, "");
  await writeFile(path.join(LOCAL_UPLOAD_DIR, fileName), payload);
  return { url: `/uploads/${fileName}`, mime };
}