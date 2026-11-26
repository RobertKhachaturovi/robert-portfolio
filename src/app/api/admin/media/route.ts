import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { requireAdminMutation } from "@/lib/auth/guards";
import { persistMediaFile } from "@/lib/media/storage";
import {
  assertAllowedMimeType,
  assertUploadSize,
  sanitizeSvgMarkup,
} from "@/lib/media/validation";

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

    const stored = await persistMediaFile(payload, mime);
    return jsonSuccess("Media uploaded successfully", stored, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}