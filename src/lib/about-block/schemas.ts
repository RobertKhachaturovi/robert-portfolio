import { z } from "zod";

const optionalUrl = z
  .string()
  .url()
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

export const createAboutBlockSchema = z.object({
  heading: z.string().trim().max(200).optional().nullable(),
  content: z.string().trim().min(1, "Content is required").max(20000),
  highlightTerms: z.array(z.string().trim().min(1).max(80)).max(32).optional(),
  imageUrl: optionalUrl,
  sortOrder: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
});

export const updateAboutBlockSchema = createAboutBlockSchema.partial();

export const reorderAboutBlocksSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});

export type CreateAboutBlockInput = z.infer<typeof createAboutBlockSchema>;
export type UpdateAboutBlockInput = z.infer<typeof updateAboutBlockSchema>;