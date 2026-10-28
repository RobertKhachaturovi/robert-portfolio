import "dotenv/config";
import assert from "node:assert/strict";
import { UserRole } from "../generated/prisma/enums";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.$connect();

  const admin = await prisma.user.findFirst({
    where: { role: UserRole.ADMIN },
    select: { email: true, passwordHash: true, role: true },
  });

  assert.ok(admin, "No admin user found. Run npm run db:seed with ADMIN_EMAIL and ADMIN_PASSWORD.");
  assert.equal(admin.role, UserRole.ADMIN);
  assert.ok(
    admin.passwordHash.startsWith("$2"),
    "Admin password must be stored as a bcrypt hash.",
  );
  assert.ok(!admin.passwordHash.includes("password"), "Password must not be stored in plaintext.");

  console.log(`Admin verified: ${admin.email} (bcrypt hash present)`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
