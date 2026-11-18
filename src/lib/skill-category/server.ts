import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { HttpError } from "@/src/lib/http-error";
import { resolvePublicIsVisibleFilter } from "@/src/lib/auth/visibility-policy";
import { slugify } from "@/src/lib/tech-stack/slug";
import type {
  CreateSkillCategoryInput,
  ListSkillCategoryQuery,
  UpdateSkillCategoryInput,
} from "@/src/lib/skill-category/schemas";

async function resolveUniqueCategorySlug(
  baseSlug: string,
  excludeId?: string,
): Promise<string> {
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = await prisma.skillCategory.findUnique({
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
  query: ListSkillCategoryQuery,
  isAdmin: boolean,
): Prisma.SkillCategoryWhereInput {
  const where: Prisma.SkillCategoryWhereInput = {};
  const isVisible = resolvePublicIsVisibleFilter(isAdmin, query.isVisible);

  if (isVisible !== undefined) {
    where.isVisible = isVisible;
  }

  return where;
}

export async function listSkillCategories(
  query: ListSkillCategoryQuery,
  options: { isAdmin: boolean },
) {
  return prisma.skillCategory.findMany({
    where: buildListWhere(query, options.isAdmin),
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { skills: true } },
    },
  });
}

export async function getSkillCategoryById(
  id: string,
  options: { isAdmin: boolean },
) {
  const item = await prisma.skillCategory.findUnique({
    where: { id },
    include: {
      _count: { select: { skills: true } },
    },
  });

  if (!item) {
    throw new HttpError(404, `Skill category with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `Skill category with id ${id} does not exist`);
  }

  return item;
}

export async function getSkillCategoryBySlug(
  slug: string,
  options: { isAdmin: boolean },
) {
  const item = await prisma.skillCategory.findUnique({
    where: { slug },
    include: {
      _count: { select: { skills: true } },
    },
  });

  if (!item) {
    throw new HttpError(404, `Skill category with slug ${slug} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `Skill category with slug ${slug} does not exist`);
  }

  return item;
}

export async function createSkillCategory(input: CreateSkillCategoryInput) {
  const baseSlug = input.slug ?? slugify(input.name);

  if (!baseSlug) {
    throw new HttpError(400, "Could not generate a valid slug from name");
  }

  const slug = await resolveUniqueCategorySlug(baseSlug);

  return prisma.skillCategory.create({
    data: {
      name: input.name,
      slug,
      sortOrder: input.sortOrder ?? 0,
      isVisible: input.isVisible ?? true,
    },
    include: {
      _count: { select: { skills: true } },
    },
  });
}

export async function updateSkillCategory(
  id: string,
  input: UpdateSkillCategoryInput,
) {
  await getSkillCategoryById(id, { isAdmin: true });

  let slug = input.slug;

  if (slug !== undefined) {
    slug = await resolveUniqueCategorySlug(slug, id);
  }

  return prisma.skillCategory.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
    },
    include: {
      _count: { select: { skills: true } },
    },
  });
}

export async function deleteSkillCategory(id: string) {
  await getSkillCategoryById(id, { isAdmin: true });

  const skillCount = await prisma.techStack.count({
    where: { categoryId: id },
  });

  if (skillCount > 0) {
    throw new HttpError(
      409,
      `Cannot delete category while ${skillCount} skill(s) still reference it`,
    );
  }

  await prisma.skillCategory.delete({ where: { id } });
}

export async function resolveCategoryIdForTechStack(input: {
  categoryId?: string;
  categorySlug?: string;
}): Promise<string> {
  if (input.categoryId) {
    const byId = await prisma.skillCategory.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });

    if (!byId) {
      throw new HttpError(400, "categoryId does not match an existing category");
    }

    return byId.id;
  }

  if (input.categorySlug) {
    const bySlug = await prisma.skillCategory.findUnique({
      where: { slug: input.categorySlug },
      select: { id: true },
    });

    if (!bySlug) {
      throw new HttpError(400, "categorySlug does not match an existing category");
    }

    return bySlug.id;
  }

  throw new HttpError(400, "categoryId or categorySlug is required");
}