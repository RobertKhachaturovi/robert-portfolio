import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const REPLACEMENTS: Array<{ match: string; iconUrl: string }> = [
  {
    match: "visualstudiocode",
    iconUrl:
      "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/visualstudiocode.svg",
  },
  {
    match: "amazonwebservices",
    iconUrl:
      "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/amazonwebservices.svg",
  },
];

async function main() {
  const { prisma } = await import("@/lib/prisma");
  const stacks = await prisma.techStack.findMany({
    select: { id: true, iconUrl: true },
  });

  let updated = 0;
  for (const stack of stacks) {
    if (!stack.iconUrl) continue;
    for (const rule of REPLACEMENTS) {
      if (stack.iconUrl.includes(rule.match)) {
        await prisma.techStack.update({
          where: { id: stack.id },
          data: { iconUrl: rule.iconUrl },
        });
        updated += 1;
        break;
      }
    }
  }

  console.log(`Updated ${updated} tech stack icon URL(s).`);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});