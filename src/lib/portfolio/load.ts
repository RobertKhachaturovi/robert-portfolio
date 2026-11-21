import { listAboutMeEntries } from "@/lib/about-me/server";
import { listContacts } from "@/lib/contact/server";
import { buildPortfolioPageData } from "@/lib/portfolio/mapper";
import type { PortfolioPageData } from "@/lib/portfolio/types";
import { listProjects } from "@/lib/project/server";
import { listSkillCategories } from "@/lib/skill-category/server";
import { listTechStacks } from "@/lib/tech-stack/server";

function isDemoPortfolioSlug(slug: string): boolean {
  return slug.startsWith("demo-");
}

export async function loadPortfolioPageData(): Promise<PortfolioPageData> {
  const [aboutMe, categories, techStack, projects, contacts] = await Promise.all([
    listAboutMeEntries({}),
    listSkillCategories({ isVisible: undefined }, { isAdmin: false }),
    listTechStacks(
      { isFeatured: undefined, isVisible: undefined },
      { isAdmin: false },
    ),
    listProjects(
      { isFeatured: undefined, isVisible: undefined, status: undefined, category: undefined },
      { isAdmin: false },
    ),
    listContacts({ isVisible: undefined }, { isAdmin: false }),
  ]);

  const hasDemoSkills = categories.some((category) =>
    isDemoPortfolioSlug(category.slug),
  );

  const portfolioCategories = hasDemoSkills
    ? categories.filter((category) => isDemoPortfolioSlug(category.slug))
    : categories;

  const portfolioTechStack = hasDemoSkills
    ? techStack.filter((item) => isDemoPortfolioSlug(item.slug))
    : techStack;

  return buildPortfolioPageData({
    aboutMe,
    categories: portfolioCategories,
    techStack: portfolioTechStack,
    projects,
    contacts,
  });
}