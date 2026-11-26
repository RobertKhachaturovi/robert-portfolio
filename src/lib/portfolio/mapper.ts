import type {
  AboutBlock,
  AboutMe,
  Contact,
  HeroContent,
  PortfolioSettings,
  Project,
  SkillCategory,
  TechStack,
} from "@generated/prisma/client";
import { isSafeHttpUrl } from "@/lib/portfolio/urls";
import { mergePortfolioLabels } from "@/lib/portfolio/labels";
import type {
  PortfolioAbout,
  PortfolioAboutBlock,
  PortfolioContactProfile,
  PortfolioHero,
  PortfolioPageData,
  PortfolioProjectItem,
  PortfolioSkillsData,
} from "@/lib/portfolio/types";

type TechStackWithCategory = TechStack & {
  category: Pick<
    SkillCategory,
    "id" | "name" | "slug" | "sortOrder" | "isVisible"
  >;
};

function splitParagraphs(content: string): string[] {
  return content
  .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function stringArrayFromJson(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
}

export function mapHeroFromRecord(hero: HeroContent): PortfolioHero {
  return {
    title: hero.heading,
    leadParagraph: hero.leadParagraph,
    subtitle: hero.subtitle,
    description: hero.description,
    scrollHint: hero.scrollHint,
    professionalTitle: hero.professionalTitle,
  };
}

export function mapAboutBlocks(blocks: AboutBlock[]): PortfolioAbout {
  const mapped: PortfolioAboutBlock[] = blocks.map((block) => ({
    id: block.id,
    heading: block.heading,
    content: block.content,
    highlightTerms: stringArrayFromJson(block.highlightTerms),
    imageUrl: isSafeHttpUrl(block.imageUrl) ? block.imageUrl : null,
  }));

  const displayName =
    mapped.find((block) => block.heading)?.heading ?? "About me";

  return {
    displayName,
    paragraphs: mapped.map((block) => block.content),
    blocks: mapped,
  };
}

export function mapHeroAndAbout(
  entries: AboutMe[],
): { hero: PortfolioHero; about: PortfolioAbout } {
  const latest = entries[0];
  const fallbackTitle = "Portfolio";

  if (!latest) {
    return {
      hero: { title: fallbackTitle, leadParagraph: null },
      about: { displayName: "", paragraphs: [], blocks: [] },
    };
  }

  const paragraphs = splitParagraphs(latest.content);

  if (paragraphs.length <= 1) {
    return {
      hero: { title: latest.title, leadParagraph: null },
      about: { displayName: latest.title, paragraphs, blocks: [] },
    };
  }

  return {
    hero: { title: latest.title, leadParagraph: paragraphs[0] ?? null },
    about: {
      displayName: latest.title,
      paragraphs: paragraphs.slice(1),
      blocks: [],
    },
  };
}

export function mapSkillsSection(input: {
  categories: SkillCategory[];
  techStack: TechStackWithCategory[];
}): PortfolioSkillsData {
  const categories = input.categories
    .filter((category) => category.isVisible)
    .map((category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      sortOrder: category.sortOrder,
    }));

  const items = input.techStack.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    websiteUrl: isSafeHttpUrl(item.websiteUrl) ? item.websiteUrl : null,
    iconUrl: isSafeHttpUrl(item.iconUrl) ? item.iconUrl : null,
    categoryId: item.category.id,
    categorySlug: item.category.slug,
    categoryName: item.category.name,
    sortOrder: item.sortOrder,
  }));

  return { categories, items };
}

function techTagsFromJson(value: Project["techStack"]): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
      .filter(Boolean);
  }

  return [];
}

function galleryFromJson(value: Project["galleryUrls"]): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter((url) => isSafeHttpUrl(url));
}

export function mapProjects(items: Project[]): PortfolioProjectItem[] {
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    imageUrl: isSafeHttpUrl(item.imageUrl) ? item.imageUrl : null,
    galleryUrls: galleryFromJson(item.galleryUrls),
    liveUrl: isSafeHttpUrl(item.liveUrl) ? item.liveUrl : null,
    githubUrl: isSafeHttpUrl(item.githubUrl) ? item.githubUrl : null,
    techTags: techTagsFromJson(item.techStack),
    status: item.status,
    isFeatured: item.isFeatured,
    sortOrder: item.sortOrder,
  }));
}

export function mapContactProfile(
  contacts: Contact[],
): PortfolioContactProfile | null {
  const profile = contacts[0];

  if (!profile) {
    return null;
  }

  return {
    contactText: profile.contactText,
    email: profile.email,
    phone: profile.phone,
    githubUrl: isSafeHttpUrl(profile.githubUrl) ? profile.githubUrl : null,
    linkedinUrl: isSafeHttpUrl(profile.linkedinUrl) ? profile.linkedinUrl : null,
    websiteUrl: isSafeHttpUrl(profile.websiteUrl) ? profile.websiteUrl : null,
  };
}

export function buildPortfolioPageData(input: {
  aboutMe: AboutMe[];
  aboutBlocks: AboutBlock[];
  heroContent: HeroContent | null;
  settings: PortfolioSettings | null;
  categories: SkillCategory[];
  techStack: TechStackWithCategory[];
  projects: Project[];
  contacts: Contact[];
}): PortfolioPageData {
  const legacy = mapHeroAndAbout(input.aboutMe);

  const hero = input.heroContent
    ? mapHeroFromRecord(input.heroContent)
    : legacy.hero;

  const about =
    input.aboutBlocks.length > 0
      ? mapAboutBlocks(input.aboutBlocks)
      : legacy.about;

  return {
    hero,
    about,
    skills: mapSkillsSection({
      categories: input.categories,
      techStack: input.techStack,
    }),
    projects: mapProjects(input.projects),
    contact: mapContactProfile(input.contacts),
    labels: mergePortfolioLabels(
      input.settings?.sectionLabels,
      input.settings?.contactLabels,
    ),
  };
}