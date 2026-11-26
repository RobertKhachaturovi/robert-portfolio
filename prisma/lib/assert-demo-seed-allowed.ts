/**
 * Guards dev-only portfolio demo seeds (never production or remote DB).
 */
export function assertDemoSeedAllowed(scriptName: string): void {
  if (process.env.NODE_ENV === "production") {
    console.error(
      `${scriptName} refused: NODE_ENV is "production". Demo seeds are local/dev only.`,
    );
    process.exit(1);
  }

  const url = (process.env.DATABASE_URL ?? "").trim().toLowerCase();

  if (!url) {
    console.error(`${scriptName} refused: DATABASE_URL is not set.`);
    process.exit(1);
  }

  const isLocalPostgres =
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.includes("@host.docker.internal");

  const isLocalFile =
    url.startsWith("file:./") ||
    url.startsWith("file:../") ||
    url.includes("dev.db");

  if (!isLocalPostgres && !isLocalFile) {
    console.error(
      `${scriptName} refused: DATABASE_URL does not look like a local/dev database.`,
    );
    console.error(
      "Use localhost Postgres or a local SQLite file. Never run demo seeds against production.",
    );
    process.exit(1);
  }
}