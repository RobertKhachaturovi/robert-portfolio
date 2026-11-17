import { z } from "zod";

export const contactMessageBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Invalid email address").max(254),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(5000, "Message is too long"),
  /** Honeypot — must be empty or omitted */
  company: z.string().optional(),
}).refine((data) => !data.company || data.company === "", {
  message: "Invalid submission",
  path: ["company"],
});

export type ContactMessageBody = z.infer<typeof contactMessageBodySchema>;