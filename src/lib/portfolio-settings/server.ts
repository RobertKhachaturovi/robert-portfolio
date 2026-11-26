import { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { UpdatePortfolioSettingsInput } from "@/lib/portfolio-settings/schemas";

function jsonOptional<T>(
  value: T | undefined,
): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined {
  if (value === undefined) {
    return undefined;
  }
  return value as Prisma.InputJsonValue;
}

export async function getPortfolioSettings() {
  return prisma.portfolioSettings.findUnique({ where: { id: "default" } });
}

export async function upsertPortfolioSettings(input: UpdatePortfolioSettingsInput) {
  return prisma.portfolioSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      siteName: input.siteName ?? null,
      metaTitle: input.metaTitle ?? null,
      metaDescription: input.metaDescription ?? null,
      ogImageUrl: input.ogImageUrl ?? null,
      faviconUrl: input.faviconUrl ?? null,
      footerText: input.footerText ?? null,
      copyrightText: input.copyrightText ?? null,
      sectionLabels: jsonOptional(input.sectionLabels) ?? Prisma.JsonNull,
      contactLabels: jsonOptional(input.contactLabels) ?? Prisma.JsonNull,
    },
    update: {
      ...(input.siteName !== undefined ? { siteName: input.siteName } : {}),
      ...(input.metaTitle !== undefined ? { metaTitle: input.metaTitle } : {}),
      ...(input.metaDescription !== undefined
        ? { metaDescription: input.metaDescription }
        : {}),
      ...(input.ogImageUrl !== undefined ? { ogImageUrl: input.ogImageUrl } : {}),
      ...(input.faviconUrl !== undefined ? { faviconUrl: input.faviconUrl } : {}),
      ...(input.footerText !== undefined ? { footerText: input.footerText } : {}),
      ...(input.copyrightText !== undefined
        ? { copyrightText: input.copyrightText }
        : {}),
      ...(input.sectionLabels !== undefined
        ? { sectionLabels: jsonOptional(input.sectionLabels) }
        : {}),
      ...(input.contactLabels !== undefined
        ? { contactLabels: jsonOptional(input.contactLabels) }
        : {}),
    },
  });
}