import { z } from "zod";

export const contactMessageBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Invalid email address").max(254),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(5000, "Message is too long"),
  /** Honeypot — must be empty or omitted (obscure name avoids autofill) */
  _hp: z.string().optional(),
}).refine((data) => !data._hp || data._hp === "", {
  message: "Invalid submission",
  path: ["_hp"],
});

export type ContactMessageBody = z.infer<typeof contactMessageBodySchema>;

export const listContactMessagesQuerySchema = z.object({
  isRead: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

export const updateContactMessageSchema = z.object({
  isRead: z.boolean().optional(),
});

export type UpdateContactMessageInput = z.infer<typeof updateContactMessageSchema>;
export type ListContactMessagesQuery = z.infer<typeof listContactMessagesQuerySchema>;