import { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http-error";
import type {
  CreateAboutBlockInput,
  UpdateAboutBlockInput,
} from "@/lib/about-block/schemas";

export async function listAboutBlocks(options: { isAdmin: boolean }) {
  return prisma.aboutBlock.findMany({
    where: options.isAdmin ? undefined : { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getAboutBlockById(id: string, options: { isAdmin: boolean }) {
  const item = await prisma.aboutBlock.findUnique({ where: { id } });
  if (!item) {
    throw new HttpError(404, `About block with id ${id} does not exist`);
  }
  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `About block with id ${id} does not exist`);
  }
  return item;
}

async function nextSortOrder() {
  const max = await prisma.aboutBlock.aggregate({ _max: { sortOrder: true } });
  return (max._max.sortOrder ?? -1) + 1;
}

export async function createAboutBlock(input: CreateAboutBlockInput) {
  return prisma.aboutBlock.create({
    data: {
      heading: input.heading ?? null,
      content: input.content,
      highlightTerms:
        input.highlightTerms === undefined
          ? undefined
          : input.highlightTerms === null
            ? Prisma.JsonNull
            : input.highlightTerms,
      imageUrl: input.imageUrl ?? null,
      sortOrder: input.sortOrder ?? (await nextSortOrder()),
      isVisible: input.isVisible ?? true,
    },
  });
}

export async function updateAboutBlock(id: string, input: UpdateAboutBlockInput) {
  await getAboutBlockById(id, { isAdmin: true });

  return prisma.aboutBlock.update({
    where: { id },
    data: {
      ...(input.heading !== undefined ? { heading: input.heading } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
      ...(input.highlightTerms !== undefined
        ? {
            highlightTerms:
              input.highlightTerms === null
                ? Prisma.JsonNull
                : input.highlightTerms,
          }
        : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
    },
  });
}

export async function deleteAboutBlock(id: string) {
  await getAboutBlockById(id, { isAdmin: true });
  await prisma.aboutBlock.delete({ where: { id } });
}

export async function reorderAboutBlocks(orderedIds: string[]) {
  const existing = await prisma.aboutBlock.findMany({ select: { id: true } });
  const existingIds = new Set(existing.map((row) => row.id));

  for (const id of orderedIds) {
    if (!existingIds.has(id)) {
      throw new HttpError(400, `Unknown about block id: ${id}`);
    }
  }

  if (orderedIds.length !== existing.length) {
    throw new HttpError(400, "orderedIds must include every about block");
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.aboutBlock.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );

  return listAboutBlocks({ isAdmin: true });
}