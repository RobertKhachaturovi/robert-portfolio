import { HttpError } from "@/lib/http-error";

const MAX_BYTES = 2 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export function assertUploadSize(byteLength: number) {
  if (byteLength > MAX_BYTES) {
    throw new HttpError(400, `File exceeds ${MAX_BYTES} byte limit`);
  }
}

export function assertAllowedMimeType(mime: string) {
  if (!ALLOWED_IMAGE_TYPES.has(mime)) {
    throw new HttpError(400, "Unsupported file type");
  }
}

/** Strip script nodes and event handlers from SVG text. */
export function sanitizeSvgMarkup(svg: string): string {
  let safe = svg.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  safe = safe.replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "");
  safe = safe.replace(/javascript:/gi, "");
  if (!/<svg[\s>]/i.test(safe)) {
    throw new HttpError(400, "Invalid SVG content");
  }
  return safe.trim();
}

export function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/svg+xml":
      return "svg";
    default:
      throw new HttpError(400, "Unsupported file type");
  }
}