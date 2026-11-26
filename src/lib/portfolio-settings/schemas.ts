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
  .max(5000)
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

export const portfolioLabelsPatchSchema = z.record(
  z.string().trim().min(1).max(80),
  z.string().trim().max(500),
);

export const updatePortfolioSettingsSchema = z.object({
  siteName: optionalText,
  metaTitle: optionalText,
  metaDescription: optionalText,
  ogImageUrl: optionalUrl,
  faviconUrl: optionalUrl,
  footerText: optionalText,
  copyrightText: optionalText,
  sectionLabels: portfolioLabelsPatchSchema.optional(),
  contactLabels: portfolioLabelsPatchSchema.optional(),
});

export type UpdatePortfolioSettingsInput = z.infer<
  typeof updatePortfolioSettingsSchema
>;