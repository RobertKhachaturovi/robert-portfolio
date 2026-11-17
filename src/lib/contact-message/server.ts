import { prisma } from "@/src/lib/prisma";
import type { ContactMessageBody } from "@/src/lib/contact-message/schemas";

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