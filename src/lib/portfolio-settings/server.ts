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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeLabelPatch(
  existing: unknown,
  patch: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (patch === undefined) {
    return undefined;
  }
  const base: Record<string, string> = {};
  if (isRecord(existing)) {
    for (const [key, value] of Object.entries(existing)) {
      if (typeof value === "string") {
        base[key] = value;
      }
    }
  }
  for (const [key, value] of Object.entries(patch)) {
    if (typeof value === "string" && value.trim()) {
      base[key] = value.trim();
    } else {
      delete base[key];
    }
  }
  return base;
}

export async function getPortfolioSettings() {
  return prisma.portfolioSettings.findUnique({ where: { id: "default" } });
}

export async function upsertPortfolioSettings(input: UpdatePortfolioSettingsInput) {
  const existing = await getPortfolioSettings();
  const sectionLabels = mergeLabelPatch(existing?.sectionLabels, input.sectionLabels);
  const contactLabels = mergeLabelPatch(existing?.contactLabels, input.contactLabels);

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
      sectionLabels: jsonOptional(sectionLabels) ?? Prisma.JsonNull,
      contactLabels: jsonOptional(contactLabels) ?? Prisma.JsonNull,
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
      ...(sectionLabels !== undefined
        ? { sectionLabels: jsonOptional(sectionLabels) }
        : {}),
      ...(contactLabels !== undefined
        ? { contactLabels: jsonOptional(contactLabels) }
        : {}),
    },
  });
}