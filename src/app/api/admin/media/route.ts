import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { requireAdminMutation } from "@/lib/auth/guards";
import {
  assertAllowedMimeType,
  assertUploadSize,
  extensionForMime,
  sanitizeSvgMarkup,
} from "@/lib/media/validation";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(request: NextRequest) {
  try {
    await requireAdminMutation(request);

    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      throw new HttpError(400, "file field is required");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    assertUploadSize(buffer.byteLength);

    const mime = file.type || "application/octet-stream";
    assertAllowedMimeType(mime);

    let payload = buffer;
    if (mime === "image/svg+xml") {
      const sanitized = sanitizeSvgMarkup(buffer.toString("utf8"));
      payload = Buffer.from(sanitized, "utf8");
    }

    await mkdir(UPLOAD_DIR, { recursive: true });

    const ext = extensionForMime(mime);
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
    const diskPath = path.join(UPLOAD_DIR, name);

    await writeFile(diskPath, payload);

  const url = `/uploads/${name}`;
    return jsonSuccess("Media uploaded successfully", { url, mime }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}