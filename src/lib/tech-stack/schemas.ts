import { z } from "zod";
import { SkillLevel } from "@/generated/prisma/enums";

const skillLevelValues = Object.values(SkillLevel) as [
  SkillLevel,
  ...SkillLevel[],
];

const optionalUrl = z
  .string()
  .url()
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

const skillsJson = z
  .union([
    z.array(z.string()),
    z.record(z.string(), z.unknown()),
    z.array(z.unknown()),
  ])
  .optional()
  .nullable();

const categorySlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const listTechStackQuerySchema = z.object({
  categoryId: z.string().trim().min(1).optional(),
  categorySlug: categorySlugSchema.optional(),
  isFeatured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  isVisible: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

const techStackBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens",
    )
    .optional(),
  categoryId: z.string().trim().min(1).optional(),
  categorySlug: categorySlugSchema.optional(),
  level: z.enum(skillLevelValues).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  iconUrl: optionalUrl,
  skills: skillsJson,
  websiteUrl: optionalUrl,
  sortOrder: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isVisible: z.boolean().optional(),
});

export const createTechStackSchema = techStackBodySchema.superRefine(
  (value, ctx) => {
    if (!value.categoryId && !value.categorySlug) {
      ctx.addIssue({
        code: "custom",
        message: "categoryId or categorySlug is required",
        path: ["categoryId"],
      });
    }
  },
);

export const updateTechStackSchema = techStackBodySchema.partial();

export type CreateTechStackInput = z.infer<typeof createTechStackSchema>;
export type UpdateTechStackInput = z.infer<typeof updateTechStackSchema>;
export type ListTechStackQuery = z.infer<typeof listTechStackQuerySchema>;