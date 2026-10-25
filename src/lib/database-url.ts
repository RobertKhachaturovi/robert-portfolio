import path from "node:path";

/**
 * Normalizes SQLite connection strings for Prisma CLI, Studio, and the driver adapter.
 * Relative `file:./…` URLs work for the schema engine but Prisma Studio expects `file://`.
 */
export function resolveDatabaseUrl(url = process.env.DATABASE_URL): string {
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  if (url.startsWith("file:./") || url.startsWith("file:../")) {
    const relativePath = url.slice("file:".length);
    return `file://${path.resolve(/* turbopackIgnore: true */ process.cwd(), relativePath)}`;
  }

  return url;
}
