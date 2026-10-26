import { z } from "zod";

const optionalUrl = z
  .string()
  .url()
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

const optionalEmail = z
  .string()
  .email("Invalid email address")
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

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === "true"));

export const listContactQuerySchema = z.object({
  isVisible: booleanQuery,
});

const contactFieldsSchema = z.object({
  email: optionalEmail,
  phone: optionalText,
  location: optionalText,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  websiteUrl: optionalUrl,
  contactText: z
    .string()
    .trim()
    .max(10000)
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  isVisible: z.boolean().optional(),
});

function hasAtLeastOneContactField(
  data: z.infer<typeof contactFieldsSchema>,
): boolean {
  return [
    data.email,
    data.phone,
    data.location,
    data.githubUrl,
    data.linkedinUrl,
    data.websiteUrl,
    data.contactText,
  ].some((value) => value != null && value !== "");
}

export const createContactSchema = contactFieldsSchema.refine(
  hasAtLeastOneContactField,
  { message: "At least one contact field is required" },
);

export const updateContactSchema = contactFieldsSchema.partial();

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type ListContactQuery = z.infer<typeof listContactQuerySchema>;
