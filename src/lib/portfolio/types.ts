export type PortfolioHero = {
  title: string;
  leadParagraph: string | null;
};

export type PortfolioAbout = {
  paragraphs: string[];
};

export type PortfolioSkillChip = {
  id: string;
  name: string;
  websiteUrl: string | null;
};

export type PortfolioProjectItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  techTags: string[];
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
  skills: PortfolioSkillChip[];
  projects: PortfolioProjectItem[];
  contact: PortfolioContactProfile | null;
};

export type PortfolioSectionKey =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "contact";