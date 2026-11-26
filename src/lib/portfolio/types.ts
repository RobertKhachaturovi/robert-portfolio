import type { PortfolioLabels } from "@/lib/portfolio/labels";

export type PortfolioHero = {
  title: string;
  leadParagraph: string | null;
  subtitle?: string | null;
  description?: string | null;
  scrollHint?: string | null;
  professionalTitle?: string | null;
};

export type PortfolioAboutBlock = {
  id: string;
  heading: string | null;
  content: string;
  highlightTerms: string[];
  imageUrl: string | null;
};

export type PortfolioAbout = {
  displayName: string;
  paragraphs: string[];
  blocks: PortfolioAboutBlock[];
};

export type PortfolioSkillCategory = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
};

export type PortfolioSkillItem = {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  iconUrl: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  sortOrder: number;
};

/** @deprecated Use PortfolioSkillItem inside PortfolioSkillsData */
export type PortfolioSkillChip = {
  id: string;
  name: string;
  websiteUrl: string | null;
};

export type PortfolioSkillsData = {
  categories: PortfolioSkillCategory[];
  items: PortfolioSkillItem[];
};

export type PortfolioProjectItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  galleryUrls: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  techTags: string[];
  status: string;
  isFeatured: boolean;
  sortOrder: number;
};

export type PortfolioContactProfile = {
  contactText: string | null;
  email: string | null;
  phone: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
};

export type PortfolioPageData = {
  hero: PortfolioHero;
  about: PortfolioAbout;
  skills: PortfolioSkillsData;
  projects: PortfolioProjectItem[];
  contact: PortfolioContactProfile | null;
  labels: PortfolioLabels;
};