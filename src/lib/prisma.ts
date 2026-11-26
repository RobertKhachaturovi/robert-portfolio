import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@generated/prisma/client";
import { resolveRuntimeDatabaseUrl } from "@/lib/database-url";

const PRISMA_CLIENT_GENERATION = "2026-postgres-vercel";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaClientGeneration: string | undefined;
  pgPool: Pool | undefined;
};

function createPool(): Pool {
  const existing = globalForPrisma.pgPool;
  if (existing) {
    return existing;
  }

  const max =
    process.env.PRISMA_PG_POOL_MAX !== undefined
      ? Math.max(1, Number(process.env.PRISMA_PG_POOL_MAX) || 1)
      : process.env.NODE_ENV === "production"
        ? 1
        : 5;

  const pool = new Pool({
    connectionString: resolveRuntimeDatabaseUrl(),
    max,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 15_000,
  });

  globalForPrisma.pgPool = pool;
  return pool;
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg(createPool());
  return new PrismaClient({ adapter });
}

function getPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma;

  if (cached && globalForPrisma.prismaClientGeneration === PRISMA_CLIENT_GENERATION) {
    return cached;
  }

  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  globalForPrisma.prismaClientGeneration = PRISMA_CLIENT_GENERATION;
  return client;
}

export const prisma = getPrismaClient();