import { z } from "zod";
import { ProjectStatus } from "@generated/prisma/enums";

const projectStatusValues = Object.values(ProjectStatus) as [
  ProjectStatus,
  ...ProjectStatus[],
];

const optionalUrl = z
  .string()
  .url()
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

const techStackJson = z
  .union([
    z.array(z.string()),
    z.record(z.string(), z.unknown()),
    z.array(z.unknown()),
  ])
  .optional()
  .nullable();

const galleryUrlsJson = z
  .array(z.string().url())
  .max(24)
  .optional()
  .nullable();

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

export const listProjectQuerySchema = z.object({
  status: z.enum(projectStatusValues).optional(),
  category: z.string().trim().min(1).optional(),
  isFeatured: booleanQuery,
  isVisible: booleanQuery,
});

export const createProjectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens",
    )
    .optional(),
  description: z.string().trim().min(1, "Description is required").max(5000),
  imageUrl: optionalUrl,
  galleryUrls: galleryUrlsJson,
  liveUrl: optionalUrl,
  githubUrl: optionalUrl,
  techStack: techStackJson,
  category: z.string().trim().max(80).optional().nullable(),
  status: z.enum(projectStatusValues).optional(),
  isFeatured: z.boolean().optional(),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ListProjectQuery = z.infer<typeof listProjectQuerySchema>;
