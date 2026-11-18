import "dotenv/config";
import { assertDemoSeedAllowed } from "./lib/assert-demo-seed-allowed";
import { prisma } from "../src/lib/prisma";

const DEMO_SLUG_PREFIX = "demo-";

async function main() {
  assertDemoSeedAllowed("clean-demo-skills");

  const deletedSkills = await prisma.techStack.deleteMany({
    where: {
      slug: { startsWith: DEMO_SLUG_PREFIX },
    },
  });

  const deletedCategories = await prisma.skillCategory.deleteMany({
    where: {
      slug: { startsWith: DEMO_SLUG_PREFIX },
    },
  });

  console.log(
    `Removed ${deletedSkills.count} demo skill(s) and ${deletedCategories.count} demo categor(ies).`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });