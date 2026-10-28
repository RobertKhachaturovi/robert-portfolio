import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { HttpError } from "@/src/lib/http-error";
import { resolvePublicIsVisibleFilter } from "@/src/lib/auth/visibility-policy";
import type {
  CreateContactInput,
  ListContactQuery,
  UpdateContactInput,
} from "@/src/lib/contact/schemas";

function buildListWhere(
  query: ListContactQuery,
  isAdmin: boolean,
): Prisma.ContactWhereInput {
  const where: Prisma.ContactWhereInput = {};

  const isVisible = resolvePublicIsVisibleFilter(isAdmin, query.isVisible);
  if (isVisible !== undefined) {
    where.isVisible = isVisible;
  }

  return where;
}

export async function listContacts(
  query: ListContactQuery,
  options: { isAdmin: boolean },
) {
  return prisma.contact.findMany({
    where: buildListWhere(query, options.isAdmin),
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getContactById(id: string, options: { isAdmin: boolean }) {
  const item = await prisma.contact.findUnique({ where: { id } });

  if (!item) {
    throw new HttpError(404, `Contact with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `Contact with id ${id} does not exist`);
  }

  return item;
}

export async function createContact(input: CreateContactInput) {
  return prisma.contact.create({
    data: {
      email: input.email ?? null,
      phone: input.phone ?? null,
      location: input.location ?? null,
      githubUrl: input.githubUrl ?? null,
      linkedinUrl: input.linkedinUrl ?? null,
      websiteUrl: input.websiteUrl ?? null,
      contactText: input.contactText ?? null,
      isVisible: input.isVisible ?? true,
    },
  });
}

export async function updateContact(id: string, input: UpdateContactInput) {
  await getContactById(id, { isAdmin: true });

  return prisma.contact.update({
    where: { id },
    data: {
      ...(input.email !== undefined ? { email: input.email } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.location !== undefined ? { location: input.location } : {}),
      ...(input.githubUrl !== undefined ? { githubUrl: input.githubUrl } : {}),
      ...(input.linkedinUrl !== undefined
        ? { linkedinUrl: input.linkedinUrl }
        : {}),
      ...(input.websiteUrl !== undefined ? { websiteUrl: input.websiteUrl } : {}),
      ...(input.contactText !== undefined
        ? { contactText: input.contactText }
        : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
    },
  });
}

export async function deleteContact(id: string) {
  await getContactById(id, { isAdmin: true });
  await prisma.contact.delete({ where: { id } });
}
