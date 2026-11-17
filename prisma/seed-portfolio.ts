import "dotenv/config";
import {
  ProjectStatus,
  SkillLevel,
  TechCategory,
} from "../generated/prisma/enums";
import { prisma } from "../src/lib/prisma";

/**
 * Idempotent demo content for the public 3D portfolio (local dev / testing).
 * Does not touch User or ContactMessage.
 */
async function main() {
  await prisma.aboutMe.upsert({
    where: { id: "seed-about-me-demo" },
    create: {
      id: "seed-about-me-demo",
      title: "Robert Khachaturov",
      content: [
        "Developer building web apps and APIs. I like clean interfaces, solid backends, and motion that feels intentional.",
        "I work with Next.js, TypeScript, and Prisma. I enjoy turning ideas into products you can ship and maintain.",
        "Open to freelance and full-time opportunities. This site pulls copy from the database — edit it in the admin when that UI is ready, or via Prisma Studio for now.",
      ].join("\n\n"),
    },
    update: {
      title: "Robert Khachaturov",
      content: [
        "Developer building web apps and APIs. I like clean interfaces, solid backends, and motion that feels intentional.",
        "I work with Next.js, TypeScript, and Prisma. I enjoy turning ideas into products you can ship and maintain.",
        "Open to freelance and full-time opportunities. This site pulls copy from the database — edit it in the admin when that UI is ready, or via Prisma Studio for now.",
      ].join("\n\n"),
    },
  });

  const skills: Array<{
    slug: string;
    name: string;
    category: TechCategory;
    level: SkillLevel;
    sortOrder: number;
    websiteUrl?: string;
  }> = [
    {
      slug: "typescript",
      name: "TypeScript",
      category: TechCategory.LANGUAGE,
      level: SkillLevel.ADVANCED,
      sortOrder: 0,
      websiteUrl: "https://www.typescriptlang.org/",
    },
    {
      slug: "nextjs",
      name: "Next.js",
      category: TechCategory.FRAMEWORK,
      level: SkillLevel.ADVANCED,
      sortOrder: 1,
      websiteUrl: "https://nextjs.org/",
    },
    {
      slug: "react",
      name: "React",
      category: TechCategory.LIBRARY,
      level: SkillLevel.ADVANCED,
      sortOrder: 2,
      websiteUrl: "https://react.dev/",
    },
    {
      slug: "prisma",
      name: "Prisma",
      category: TechCategory.DATABASE,
      level: SkillLevel.ADVANCED,
      sortOrder: 3,
      websiteUrl: "https://www.prisma.io/",
    },
    {
      slug: "threejs",
      name: "Three.js",
      category: TechCategory.LIBRARY,
      level: SkillLevel.INTERMEDIATE,
      sortOrder: 4,
      websiteUrl: "https://threejs.org/",
    },
    {
      slug: "tailwind",
      name: "Tailwind CSS",
      category: TechCategory.STYLING,
      level: SkillLevel.ADVANCED,
      sortOrder: 5,
    },
  ];

  for (const skill of skills) {
    await prisma.techStack.upsert({
      where: { slug: skill.slug },
      create: {
        ...skill,
        isVisible: true,
        isFeatured: skill.sortOrder < 3,
      },
      update: {
        name: skill.name,
        category: skill.category,
        level: skill.level,
        sortOrder: skill.sortOrder,
        websiteUrl: skill.websiteUrl ?? null,
        isVisible: true,
      },
    });
  }

  const projects: Array<{
    slug: string;
    title: string;
    description: string;
    sortOrder: number;
    githubUrl?: string;
    techStack: string[];
  }> = [
    {
      slug: "cosmic-portfolio",
      title: "Cosmic portfolio",
      description:
        "Scroll-driven 3D landing page with planet, astronaut, and sections fed from this API.",
      sortOrder: 0,
      githubUrl: "https://github.com/RobertKhachaturovi/my-portfolio",
      techStack: ["Next.js", "Three.js", "Prisma"],
    },
    {
      slug: "admin-content-api",
      title: "Admin content API",
      description:
        "REST CRUD for projects, skills, about, and contact with Auth.js admin protection.",
      sortOrder: 1,
      techStack: ["Next.js", "Auth.js", "Zod", "SQLite"],
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      create: {
        slug: project.slug,
        title: project.title,
        description: project.description,
        sortOrder: project.sortOrder,
        githubUrl: project.githubUrl ?? null,
        techStack: project.techStack,
        status: ProjectStatus.COMPLETED,
        isVisible: true,
        isFeatured: project.sortOrder === 0,
      },
      update: {
        title: project.title,
        description: project.description,
        sortOrder: project.sortOrder,
        githubUrl: project.githubUrl ?? null,
        techStack: project.techStack,
        isVisible: true,
      },
    });
  }

  const existingContact = await prisma.contact.findFirst({
    where: { isVisible: true },
    orderBy: { updatedAt: "desc" },
  });

  if (!existingContact) {
    await prisma.contact.create({
      data: {
        email: "hello@example.com",
        contactText: "Questions about a project or collaboration? Send a message below.",
        githubUrl: "https://github.com/RobertKhachaturovi",
        linkedinUrl: "https://www.linkedin.com/",
        isVisible: true,
      },
    });
  }

  console.log("Portfolio demo content seeded (AboutMe, TechStack, Projects, Contact).");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });