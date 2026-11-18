import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers, and hyphens",
  );

export const listSkillCategoryQuerySchema = z.object({
  isVisible: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

export const createSkillCategorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: slugSchema.optional(),
  sortOrder: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
});

export const updateSkillCategorySchema = createSkillCategorySchema.partial();

export type CreateSkillCategoryInput = z.infer<typeof createSkillCategorySchema>;
export type UpdateSkillCategoryInput = z.infer<typeof updateSkillCategorySchema>;
export type ListSkillCategoryQuery = z.infer<typeof listSkillCategoryQuerySchema>;