import { createHash } from "node:crypto";
import { HttpError } from "@/src/lib/http-error";

type Bucket = {
  count: number;
  windowStart: number;
  blockedUntil: number;
};

const buckets = new Map<string, Bucket>();

const MAX_PER_WINDOW = 5;
const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;

export function hashClientIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }

  return "unknown";
}

export function assertContactMessageRateLimit(ipHash: string): void {
  const now = Date.now();
  const bucket = buckets.get(ipHash);

  if (!bucket) {
    return;
  }

  if (bucket.blockedUntil > now) {
    throw new HttpError(429, "Too many messages. Try again later.");
  }

  if (now - bucket.windowStart > WINDOW_MS) {
    buckets.delete(ipHash);
    return;
  }

  if (bucket.count >= MAX_PER_WINDOW) {
    bucket.blockedUntil = now + BLOCK_MS;
    throw new HttpError(429, "Too many messages. Try again later.");
  }
}

export function recordContactMessageAttempt(ipHash: string): void {
  const now = Date.now();
  const bucket = buckets.get(ipHash) ?? {
    count: 0,
    windowStart: now,
    blockedUntil: 0,
  };

  if (now - bucket.windowStart > WINDOW_MS) {
    bucket.count = 0;
    bucket.windowStart = now;
    bucket.blockedUntil = 0;
  }

  bucket.count += 1;
  buckets.set(ipHash, bucket);
}

export function resetContactMessageRateLimits(): void {
  buckets.clear();
}