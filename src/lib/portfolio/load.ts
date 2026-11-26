import { listAboutBlocks } from "@/lib/about-block/server";
import { listAboutMeEntries } from "@/lib/about-me/server";
import { listContacts } from "@/lib/contact/server";
import { getPublicHeroContent } from "@/lib/hero-content/server";
import { buildPortfolioPageData } from "@/lib/portfolio/mapper";
import type { PortfolioPageData } from "@/lib/portfolio/types";
import { getPortfolioSettings } from "@/lib/portfolio-settings/server";
import { listProjects } from "@/lib/project/server";
import { listSkillCategories } from "@/lib/skill-category/server";
import { listTechStacks } from "@/lib/tech-stack/server";

function isDemoPortfolioSlug(slug: string): boolean {
  return slug.startsWith("demo-");
}

export async function loadPortfolioPageData(): Promise<PortfolioPageData> {
  const [aboutMe, aboutBlocks, heroContent, settings, categories, techStack, projects, contacts] =
    await Promise.all([
    listAboutMeEntries({}),
    listAboutBlocks({ isAdmin: false }),
    getPublicHeroContent(),
    getPortfolioSettings(),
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

  const hasNonDemoCategories = categories.some(
    (category) => !isDemoPortfolioSlug(category.slug),
  );
  const hasDemoCategories = categories.some((category) =>
    isDemoPortfolioSlug(category.slug),
  );

  const portfolioCategories = hasNonDemoCategories
    ? categories.filter((category) => !isDemoPortfolioSlug(category.slug))
    : hasDemoCategories
      ? categories.filter((category) => isDemoPortfolioSlug(category.slug))
      : categories;

  const portfolioTechStack = hasNonDemoCategories
    ? techStack.filter((item) => !isDemoPortfolioSlug(item.slug))
    : hasDemoCategories
      ? techStack.filter((item) => isDemoPortfolioSlug(item.slug))
      : techStack;

  return buildPortfolioPageData({
    aboutMe,
    aboutBlocks,
    heroContent,
    settings,
    categories: portfolioCategories,
    techStack: portfolioTechStack,
    projects,
    contacts,
  });
}