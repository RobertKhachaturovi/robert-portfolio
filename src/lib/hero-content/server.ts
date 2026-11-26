import { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http-error";
import type { UpdateHeroContentInput } from "@/lib/hero-content/schemas";

function jsonOptional<T>(
  value: T | undefined | null,
): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return Prisma.JsonNull;
  }
  return value as Prisma.InputJsonValue;
}

export async function getPublicHeroContent() {
  const row = await prisma.heroContent.findUnique({ where: { id: "default" } });
  if (!row?.isVisible) {
    return null;
  }
  return row;
}

export async function getHeroContentForAdmin() {
  return prisma.heroContent.findUnique({ where: { id: "default" } });
}

export async function upsertHeroContent(input: UpdateHeroContentInput) {
  const existing = await prisma.heroContent.findUnique({ where: { id: "default" } });

  if (!existing && !input.heading) {
    throw new HttpError(400, "heading is required when creating hero content");
  }

  return prisma.heroContent.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      heading: input.heading ?? "Portfolio",
      professionalTitle: input.professionalTitle ?? null,
      leadParagraph: input.leadParagraph ?? null,
      subtitle: input.subtitle ?? null,
      description: input.description ?? null,
      highlightedWords: jsonOptional(input.highlightedWords) ?? Prisma.JsonNull,
      profileImageUrl: input.profileImageUrl ?? null,
      illustrationUrl: input.illustrationUrl ?? null,
      scrollHint: input.scrollHint ?? null,
      buttons: jsonOptional(input.buttons) ?? Prisma.JsonNull,
      socialLinks: jsonOptional(input.socialLinks) ?? Prisma.JsonNull,
      showScrollHint: input.showScrollHint ?? true,
      isVisible: input.isVisible ?? true,
    },
    update: {
      ...(input.heading !== undefined ? { heading: input.heading } : {}),
      ...(input.professionalTitle !== undefined
        ? { professionalTitle: input.professionalTitle }
        : {}),
      ...(input.leadParagraph !== undefined
        ? { leadParagraph: input.leadParagraph }
        : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.highlightedWords !== undefined
        ? { highlightedWords: jsonOptional(input.highlightedWords) }
        : {}),
      ...(input.profileImageUrl !== undefined
        ? { profileImageUrl: input.profileImageUrl }
        : {}),
      ...(input.illustrationUrl !== undefined
        ? { illustrationUrl: input.illustrationUrl }
        : {}),
      ...(input.scrollHint !== undefined ? { scrollHint: input.scrollHint } : {}),
      ...(input.buttons !== undefined ? { buttons: jsonOptional(input.buttons) } : {}),
      ...(input.socialLinks !== undefined
        ? { socialLinks: jsonOptional(input.socialLinks) }
        : {}),
      ...(input.showScrollHint !== undefined
        ? { showScrollHint: input.showScrollHint }
        : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
    },
  });
}