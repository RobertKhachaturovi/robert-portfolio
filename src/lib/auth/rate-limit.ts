import { HttpError } from "@/src/lib/http-error";

type Bucket = {
  failures: number;
  blockedUntil: number;
};

const buckets = new Map<string, Bucket>();

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;

function normalizeKey(email: string): string {
  return email.trim().toLowerCase();
}

export function checkLoginRateLimit(email: string): { allowed: boolean } {
  const key = normalizeKey(email);
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket) {
    return { allowed: true };
  }

  if (bucket.blockedUntil > now) {
    return { allowed: false };
  }

  if (now - (bucket.blockedUntil - BLOCK_MS) > WINDOW_MS) {
    buckets.delete(key);
    return { allowed: true };
  }

  return { allowed: bucket.failures < MAX_FAILURES };
}

export function recordLoginFailure(email: string): void {
  const key = normalizeKey(email);
  const now = Date.now();
  const bucket = buckets.get(key) ?? { failures: 0, blockedUntil: 0 };

  bucket.failures += 1;

  if (bucket.failures >= MAX_FAILURES) {
    bucket.blockedUntil = now + BLOCK_MS;
  }

  buckets.set(key, bucket);
}

export function clearLoginFailures(email: string): void {
  buckets.delete(normalizeKey(email));
}

export function assertLoginRateLimit(email: string): void {
  if (!checkLoginRateLimit(email).allowed) {
    throw new HttpError(429, "Too many login attempts. Try again later.");
  }
}

export function resetLoginRateLimits(): void {
  buckets.clear();
}
