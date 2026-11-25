import "dotenv/config";
import { assertDemoSeedAllowed } from "./lib/assert-demo-seed-allowed";
import { prisma } from "../src/lib/prisma";

const DEMO_CATEGORY_SLUG_PREFIX = "demo-";

const DEMO_CATEGORIES = [
  { slug: "demo-frontend", name: "Frontend", sortOrder: 0 },
  { slug: "demo-backend", name: "Backend", sortOrder: 1 },
  { slug: "demo-tools", name: "Tools", sortOrder: 2 },
] as const;

type DemoCategorySlug = (typeof DEMO_CATEGORIES)[number]["slug"];

const DEMO_SKILLS: Array<{
  slug: string;
  name: string;
  category: DemoCategorySlug;
  sortOrder: number;
  websiteUrl: string;
  iconUrl: string;
}> = [
  {
    slug: "demo-typescript",
    name: "TypeScript",
    category: "demo-frontend",
    sortOrder: 0,
    websiteUrl: "https://www.typescriptlang.org/",
    iconUrl: "https://cdn.simpleicons.org/typescript/3178C6",
  },
  {
    slug: "demo-nextjs",
    name: "Next.js",
    category: "demo-frontend",
    sortOrder: 1,
    websiteUrl: "https://nextjs.org/",
    iconUrl: "https://cdn.simpleicons.org/nextdotjs/ffffff",
  },
  {
    slug: "demo-react",
    name: "React",
    category: "demo-frontend",
    sortOrder: 2,
    websiteUrl: "https://react.dev/",
    iconUrl: "https://cdn.simpleicons.org/react/61DAFB",
  },
  {
    slug: "demo-angular",
    name: "Angular",
    category: "demo-frontend",
    sortOrder: 3,
    websiteUrl: "https://angular.dev/",
    iconUrl: "https://cdn.simpleicons.org/angular/DD0031",
  },
  {
    slug: "demo-javascript",
    name: "JavaScript",
    category: "demo-frontend",
    sortOrder: 4,
    websiteUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    iconUrl: "https://cdn.simpleicons.org/javascript/F7DF1E",
  },
  {
    slug: "demo-threejs",
    name: "Three.js",
    category: "demo-frontend",
    sortOrder: 5,
    websiteUrl: "https://threejs.org/",
    iconUrl: "https://cdn.simpleicons.org/threedotjs/ffffff",
  },
  {
    slug: "demo-tailwind",
    name: "Tailwind CSS",
    category: "demo-frontend",
    sortOrder: 6,
    websiteUrl: "https://tailwindcss.com/",
    iconUrl: "https://cdn.simpleicons.org/tailwindcss/06B6D4",
  },
  {
    slug: "demo-prisma",
    name: "Prisma",
    category: "demo-backend",
    sortOrder: 0,
    websiteUrl: "https://www.prisma.io/",
    iconUrl: "https://cdn.simpleicons.org/prisma/2D3748",
  },
  {
    slug: "demo-nodejs",
    name: "Node.js",
    category: "demo-backend",
    sortOrder: 1,
    websiteUrl: "https://nodejs.org/",
    iconUrl: "https://cdn.simpleicons.org/nodedotjs/339933",
  },
  {
    slug: "demo-python",
    name: "Python",
    category: "demo-backend",
    sortOrder: 2,
    websiteUrl: "https://www.python.org/",
    iconUrl: "https://cdn.simpleicons.org/python/3776AB",
  },
  {
    slug: "demo-postgresql",
    name: "PostgreSQL",
    category: "demo-backend",
    sortOrder: 3,
    websiteUrl: "https://www.postgresql.org/",
    iconUrl: "https://cdn.simpleicons.org/postgresql/4169E1",
  },
  {
    slug: "demo-mongodb",
    name: "MongoDB",
    category: "demo-backend",
    sortOrder: 4,
    websiteUrl: "https://www.mongodb.com/",
    iconUrl: "https://cdn.simpleicons.org/mongodb/47A248",
  },
  {
    slug: "demo-firebase",
    name: "Firebase",
    category: "demo-backend",
    sortOrder: 5,
    websiteUrl: "https://firebase.google.com/",
    iconUrl: "https://cdn.simpleicons.org/firebase/DD2C00",
  },
  {
    slug: "demo-docker",
    name: "Docker",
    category: "demo-tools",
    sortOrder: 0,
    websiteUrl: "https://www.docker.com/",
    iconUrl: "https://cdn.simpleicons.org/docker/2496ED",
  },
  {
    slug: "demo-git",
    name: "Git",
    category: "demo-tools",
    sortOrder: 1,
    websiteUrl: "https://git-scm.com/",
    iconUrl: "https://cdn.simpleicons.org/git/F05032",
  },
  {
    slug: "demo-github",
    name: "GitHub",
    category: "demo-tools",
    sortOrder: 2,
    websiteUrl: "https://github.com/",
    iconUrl: "https://cdn.simpleicons.org/github/ffffff",
  },
  {
    slug: "demo-figma",
    name: "Figma",
    category: "demo-tools",
    sortOrder: 3,
    websiteUrl: "https://www.figma.com/",
    iconUrl: "https://cdn.simpleicons.org/figma/F24E1E",
  },
  {
    slug: "demo-vscode",
    name: "VS Code",
    category: "demo-tools",
    sortOrder: 4,
    websiteUrl: "https://code.visualstudio.com/",
    iconUrl:
      "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/visualstudiocode.svg",
  },
  {
    slug: "demo-linux",
    name: "Linux",
    category: "demo-tools",
    sortOrder: 5,
    websiteUrl: "https://kernel.org/",
    iconUrl: "https://cdn.simpleicons.org/linux/FCC624",
  },
  {
    slug: "demo-aws",
    name: "AWS",
    category: "demo-tools",
    sortOrder: 6,
    websiteUrl: "https://aws.amazon.com/",
    iconUrl:
      "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/amazonwebservices.svg",
  },
];

async function main() {
  assertDemoSeedAllowed("seed-demo-skills");

  const categoryBySlug = new Map<string, string>();

  for (const category of DEMO_CATEGORIES) {
    const row = await prisma.skillCategory.upsert({
      where: { slug: category.slug },
      create: {
        name: category.name,
        slug: category.slug,
        sortOrder: category.sortOrder,
        isVisible: true,
      },
      update: {
        name: category.name,
        sortOrder: category.sortOrder,
        isVisible: true,
      },
    });
    categoryBySlug.set(category.slug, row.id);
  }

  for (const skill of DEMO_SKILLS) {
    const categoryId = categoryBySlug.get(skill.category);

    if (!categoryId) {
      throw new Error(`Missing demo category: ${skill.category}`);
    }

    await prisma.techStack.upsert({
      where: { slug: skill.slug },
      create: {
        name: skill.name,
        slug: skill.slug,
        categoryId,
        websiteUrl: skill.websiteUrl,
        iconUrl: skill.iconUrl,
        sortOrder: skill.sortOrder,
        isVisible: true,
        isFeatured: skill.sortOrder < 3,
      },
      update: {
        name: skill.name,
        categoryId,
        websiteUrl: skill.websiteUrl,
        iconUrl: skill.iconUrl,
        sortOrder: skill.sortOrder,
        isVisible: true,
      },
    });
  }

  console.log(
    `Demo skills seeded: ${DEMO_CATEGORIES.length} categories, ${DEMO_SKILLS.length} skills (slug prefix "${DEMO_CATEGORY_SLUG_PREFIX}").`,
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