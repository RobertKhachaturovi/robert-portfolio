/** Default category rows seeded from the former TechCategory enum. */
export const LEGACY_SKILL_CATEGORY_SEEDS = [
  { slug: "language", name: "Languages", sortOrder: 0 },
  { slug: "framework", name: "Frameworks", sortOrder: 1 },
  { slug: "library", name: "Libraries", sortOrder: 2 },
  { slug: "styling", name: "Styling", sortOrder: 3 },
  { slug: "database", name: "Databases", sortOrder: 4 },
  { slug: "backend", name: "Backend", sortOrder: 5 },
  { slug: "tool", name: "Tools", sortOrder: 6 },
  { slug: "other", name: "Other", sortOrder: 7 },
] as const;

export const LEGACY_ENUM_TO_CATEGORY_SLUG: Record<string, string> = {
  LANGUAGE: "language",
  FRAMEWORK: "framework",
  LIBRARY: "library",
  STYLING: "styling",
  DATABASE: "database",
  BACKEND: "backend",
  TOOL: "tool",
  OTHER: "other",
};