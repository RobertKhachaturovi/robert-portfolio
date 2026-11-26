import { z } from "zod";

const optionalUrl = z
  .string()
  .url()
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

const optionalText = z
  .string()
  .trim()
  .max(10000)
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

export const heroButtonSchema = z.object({
  label: z.string().trim().min(1).max(120),
  href: z.string().url(),
  isVisible: z.boolean().optional(),
});

export const heroSocialLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  href: z.string().url(),
  icon: z.enum(["email", "github", "linkedin", "phone", "website"]).optional(),
  isVisible: z.boolean().optional(),
});

export const updateHeroContentSchema = z.object({
  heading: z.string().trim().min(1).max(200).optional(),
  professionalTitle: optionalText,
  leadParagraph: optionalText,
  subtitle: optionalText,
  description: optionalText,
  highlightedWords: z.array(z.string().trim().min(1).max(80)).max(24).optional(),
  profileImageUrl: optionalUrl,
  illustrationUrl: optionalUrl,
  scrollHint: optionalText,
  buttons: z.array(heroButtonSchema).max(6).optional(),
  socialLinks: z.array(heroSocialLinkSchema).max(12).optional(),
  showScrollHint: z.boolean().optional(),
  isVisible: z.boolean().optional(),
});

export type UpdateHeroContentInput = z.infer<typeof updateHeroContentSchema>;