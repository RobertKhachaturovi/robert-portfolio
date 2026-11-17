import { listAboutMeEntries } from "@/src/lib/about-me/server";
import { listContacts } from "@/src/lib/contact/server";
import { buildPortfolioPageData } from "@/src/lib/portfolio/mapper";
import type { PortfolioPageData } from "@/src/lib/portfolio/types";
import { listProjects } from "@/src/lib/project/server";
import { listTechStacks } from "@/src/lib/tech-stack/server";

export async function loadPortfolioPageData(): Promise<PortfolioPageData> {
  const [aboutMe, techStack, projects, contacts] = await Promise.all([
    listAboutMeEntries({}),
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

  return buildPortfolioPageData({ aboutMe, techStack, projects, contacts });
}