import { z } from "zod";

export const listAboutMeQuerySchema = z.object({});

export const createAboutMeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120).optional(),
  content: z.string().trim().min(1, "Content is required").max(50000),
});

export const updateAboutMeSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  content: z.string().trim().min(1).max(50000).optional(),
});

export type CreateAboutMeInput = z.infer<typeof createAboutMeSchema>;
export type UpdateAboutMeInput = z.infer<typeof updateAboutMeSchema>;
export type ListAboutMeQuery = z.infer<typeof listAboutMeQuerySchema>;
