import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http-error";
import type {
  ContactMessageBody,
  ListContactMessagesQuery,
  UpdateContactMessageInput,
} from "@/lib/contact-message/schemas";

export async function listContactMessages(query: ListContactMessagesQuery) {
  return prisma.contactMessage.findMany({
    where:
      query.isRead === undefined ? undefined : { isRead: query.isRead },
    orderBy: { createdAt: "desc" },
  });
}

export async function getContactMessageById(id: string) {
  const item = await prisma.contactMessage.findUnique({ where: { id } });
  if (!item) {
    throw new HttpError(404, `Contact message with id ${id} does not exist`);
  }
  return item;
}

export async function updateContactMessage(
  id: string,
  input: UpdateContactMessageInput,
) {
  await getContactMessageById(id);
  return prisma.contactMessage.update({
    where: { id },
    data: {
      ...(input.isRead !== undefined ? { isRead: input.isRead } : {}),
    },
  });
}

export async function deleteContactMessage(id: string) {
  await getContactMessageById(id);
  await prisma.contactMessage.delete({ where: { id } });
}

export async function createContactMessage(
  input: ContactMessageBody,
  ipHash: string | null,
) {
  return prisma.contactMessage.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      message: input.message,
      ipHash,
    },
    select: { id: true, createdAt: true },
  });
}