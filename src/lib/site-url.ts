/**
 * Canonical public site URL for metadata, sitemap, and robots.
 * Preview: falls back to VERCEL_URL when AUTH_URL is unset for that environment.
 */
export function getSiteUrl(): string {
  const fromAuth = process.env.AUTH_URL?.trim();
  if (fromAuth) {
    return fromAuth.replace(/\/$/, "");
  }

  const vercelHost = process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    return `https://${vercelHost.replace(/\/$/, "")}`;
  }

  return "http://localhost:3000";
}