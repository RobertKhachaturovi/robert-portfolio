import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { HttpError } from "@/src/lib/http-error";
import { slugify } from "@/src/lib/tech-stack/slug";
import { resolvePublicIsVisibleFilter } from "@/src/lib/auth/visibility-policy";
import { resolveCategoryIdForTechStack } from "@/src/lib/skill-category/server";
import type {
  CreateTechStackInput,
  ListTechStackQuery,
  UpdateTechStackInput,
} from "@/src/lib/tech-stack/schemas";

const techStackInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
      isVisible: true,
    },
  },
} satisfies Prisma.TechStackInclude;

function toPrismaJson(
  value: CreateTechStackInput["skills"] | UpdateTechStackInput["skills"],
): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return Prisma.JsonNull;
  }

  return value as Prisma.InputJsonValue;
}

async function resolveUniqueSlug(
  baseSlug: string,
  excludeId?: string,
): Promise<string> {
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = await prisma.techStack.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing || existing.id === excludeId) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

function buildListWhere(
  query: ListTechStackQuery,
  isAdmin: boolean,
): Prisma.TechStackWhereInput {
  const where: Prisma.TechStackWhereInput = {};

  if (query.categoryId !== undefined) {
    where.categoryId = query.categoryId;
  }

  const categoryFilter: Prisma.SkillCategoryWhereInput = {};

  if (query.categorySlug !== undefined) {
    categoryFilter.slug = query.categorySlug;
  }

  if (!isAdmin) {
    categoryFilter.isVisible = true;
  }

  if (Object.keys(categoryFilter).length > 0) {
    where.category = categoryFilter;
  }

  if (query.isFeatured !== undefined) {
    where.isFeatured = query.isFeatured;
  }

  const isVisible = resolvePublicIsVisibleFilter(isAdmin, query.isVisible);
  if (isVisible !== undefined) {
    where.isVisible = isVisible;
  }

  return where;
}

export async function listTechStacks(
  query: ListTechStackQuery,
  options: { isAdmin: boolean },
) {
  return prisma.techStack.findMany({
    where: buildListWhere(query, options.isAdmin),
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: techStackInclude,
  });
}

export async function getTechStackById(
  id: string,
  options: { isAdmin: boolean },
) {
  const item = await prisma.techStack.findUnique({
    where: { id },
    include: techStackInclude,
  });

  if (!item) {
    throw new HttpError(404, `Tech stack item with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `Tech stack item with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.category.isVisible) {
    throw new HttpError(404, `Tech stack item with id ${id} does not exist`);
  }

  return item;
}

export async function createTechStack(input: CreateTechStackInput) {
  const baseSlug = input.slug ?? slugify(input.name);

  if (!baseSlug) {
    throw new HttpError(400, "Could not generate a valid slug from name");
  }

  const slug = await resolveUniqueSlug(baseSlug);
  const categoryId = await resolveCategoryIdForTechStack({
    categoryId: input.categoryId,
    categorySlug: input.categorySlug,
  });

  return prisma.techStack.create({
    data: {
      name: input.name,
      slug,
      categoryId,
      level: input.level ?? null,
      description: input.description ?? null,
      iconUrl: input.iconUrl ?? null,
      skills: toPrismaJson(input.skills),
      websiteUrl: input.websiteUrl ?? null,
      sortOrder: input.sortOrder ?? 0,
      isFeatured: input.isFeatured ?? false,
      isVisible: input.isVisible ?? true,
    },
    include: techStackInclude,
  });
}

export async function updateTechStack(id: string, input: UpdateTechStackInput) {
  await getTechStackById(id, { isAdmin: true });

  let slug = input.slug;

  if (slug !== undefined) {
    slug = await resolveUniqueSlug(slug, id);
  }

  let categoryId: string | undefined;

  if (input.categoryId !== undefined || input.categorySlug !== undefined) {
    categoryId = await resolveCategoryIdForTechStack({
      categoryId: input.categoryId,
      categorySlug: input.categorySlug,
    });
  }

  return prisma.techStack.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(categoryId !== undefined ? { categoryId } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.iconUrl !== undefined ? { iconUrl: input.iconUrl } : {}),
      ...(input.skills !== undefined
        ? { skills: toPrismaJson(input.skills) }
        : {}),
      ...(input.websiteUrl !== undefined ? { websiteUrl: input.websiteUrl } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
    },
    include: techStackInclude,
  });
}

export async function deleteTechStack(id: string) {
  await getTechStackById(id, { isAdmin: true });
  await prisma.techStack.delete({ where: { id } });
}