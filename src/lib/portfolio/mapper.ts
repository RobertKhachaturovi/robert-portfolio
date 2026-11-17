import type { AboutMe, Contact, Project, TechStack } from "@/generated/prisma/client";
import { isSafeHttpUrl } from "@/src/lib/portfolio/urls";
import type {
  PortfolioAbout,
  PortfolioContactProfile,
  PortfolioHero,
  PortfolioPageData,
  PortfolioProjectItem,
  PortfolioSkillChip,
} from "@/src/lib/portfolio/types";

function splitParagraphs(content: string): string[] {
  return content
  .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function mapHeroAndAbout(
  entries: AboutMe[],
): { hero: PortfolioHero; about: PortfolioAbout } {
  const latest = entries[0];
  const fallbackTitle = "Portfolio";

  if (!latest) {
    return {
      hero: { title: fallbackTitle, leadParagraph: null },
      about: { paragraphs: [] },
    };
  }

  const paragraphs = splitParagraphs(latest.content);

  if (paragraphs.length <= 1) {
    return {
      hero: { title: latest.title, leadParagraph: null },
      about: { paragraphs },
    };
  }

  return {
    hero: { title: latest.title, leadParagraph: paragraphs[0] ?? null },
    about: { paragraphs: paragraphs.slice(1) },
  };
}

export function mapTechStack(items: TechStack[]): PortfolioSkillChip[] {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    websiteUrl: isSafeHttpUrl(item.websiteUrl) ? item.websiteUrl : null,
  }));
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

export function mapProjects(items: Project[]): PortfolioProjectItem[] {
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    imageUrl: isSafeHttpUrl(item.imageUrl) ? item.imageUrl : null,
    liveUrl: isSafeHttpUrl(item.liveUrl) ? item.liveUrl : null,
    githubUrl: isSafeHttpUrl(item.githubUrl) ? item.githubUrl : null,
    techTags: techTagsFromJson(item.techStack),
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
  techStack: TechStack[];
  projects: Project[];
  contacts: Contact[];
}): PortfolioPageData {
  const { hero, about } = mapHeroAndAbout(input.aboutMe);

  return {
    hero,
    about,
    skills: mapTechStack(input.techStack),
    projects: mapProjects(input.projects),
    contact: mapContactProfile(input.contacts),
  };
}