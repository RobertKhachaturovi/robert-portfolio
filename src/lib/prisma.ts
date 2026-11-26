import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@generated/prisma/client";
import { resolveDatabaseUrl } from "@/lib/database-url";

/** Bump when new Prisma models are added so dev HMR does not keep a stale client. */
const PRISMA_CLIENT_GENERATION = "2026-cms-models";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaClientGeneration: string | undefined;
};

function createPrismaClient() {
  const adapter = new PrismaBetterSqlite3({ url: resolveDatabaseUrl() });
  return new PrismaClient({ adapter });
}

function clientHasCmsDelegates(client: PrismaClient): boolean {
  const record = client as unknown as Record<string, unknown>;
  return (
    typeof record.aboutBlock === "object" &&
    record.aboutBlock !== null &&
    typeof record.heroContent === "object" &&
    record.heroContent !== null
  );
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;

  if (
    cached &&
    globalForPrisma.prismaClientGeneration === PRISMA_CLIENT_GENERATION &&
    clientHasCmsDelegates(cached)
  ) {
    return cached;
  }

  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  globalForPrisma.prismaClientGeneration = PRISMA_CLIENT_GENERATION;
  return client;
}

export const prisma = getPrismaClient();
