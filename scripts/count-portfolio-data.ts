import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const [aboutMe, techStack, projects, contact] = await Promise.all([
    prisma.aboutMe.count(),
    prisma.techStack.count(),
    prisma.project.count(),
    prisma.contact.count(),
  ]);
  console.log({ aboutMe, techStack, projects, contact });
}

main()
  .finally(() => prisma.$disconnect());