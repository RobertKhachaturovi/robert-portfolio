import { prisma } from "@/src/lib/prisma";
import { HttpError } from "@/src/lib/http-error";
import type {
  CreateAboutMeInput,
  ListAboutMeQuery,
  UpdateAboutMeInput,
} from "@/src/lib/about-me/schemas";

export async function listAboutMeEntries(_query?: ListAboutMeQuery) {
  void _query;
  return prisma.aboutMe.findMany({
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getAboutMeById(id: string) {
  const item = await prisma.aboutMe.findUnique({ where: { id } });

  if (!item) {
    throw new HttpError(404, `About me entry with id ${id} does not exist`);
  }

  return item;
}

export async function createAboutMe(input: CreateAboutMeInput) {
  return prisma.aboutMe.create({
    data: {
      title: input.title,
      content: input.content,
    },
  });
}

export async function updateAboutMe(id: string, input: UpdateAboutMeInput) {
  await getAboutMeById(id);

  return prisma.aboutMe.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
    },
  });
}

export async function deleteAboutMe(id: string) {
  await getAboutMeById(id);
  await prisma.aboutMe.delete({ where: { id } });
}
