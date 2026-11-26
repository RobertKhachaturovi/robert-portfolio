/**
 * Database URLs for Prisma CLI (migrations) and runtime (driver adapter).
 *
 * - DATABASE_URL: pooled/runtime URL (Vercel serverless / PgBouncer when provided).
 * - DIRECT_DATABASE_URL: direct Postgres for `prisma migrate deploy` and Studio when required.
 */
export function resolveRuntimeDatabaseUrl(
  url = process.env.DATABASE_URL,
): string {
  if (!url?.trim()) {
    throw new Error("DATABASE_URL is not set");
  }
  return url.trim();
}

export function resolveDirectDatabaseUrl(): string {
  const direct = process.env.DIRECT_DATABASE_URL?.trim();
  if (direct) {
    return direct;
  }
  return resolveRuntimeDatabaseUrl();
}

/** @deprecated Use resolveRuntimeDatabaseUrl — kept for imports during transition. */
export function resolveDatabaseUrl(url?: string): string {
  return resolveRuntimeDatabaseUrl(url);
}