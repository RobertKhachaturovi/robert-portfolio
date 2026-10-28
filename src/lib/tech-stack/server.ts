import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { HttpError } from "@/src/lib/http-error";
import { slugify } from "@/src/lib/tech-stack/slug";
import { resolvePublicIsVisibleFilter } from "@/src/lib/auth/visibility-policy";
import type {
  CreateTechStackInput,
  ListTechStackQuery,
  UpdateTechStackInput,
} from "@/src/lib/tech-stack/schemas";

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

  if (query.category !== undefined) {
    where.category = query.category;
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
  });
}

export async function getTechStackById(
  id: string,
  options: { isAdmin: boolean },
) {
  const item = await prisma.techStack.findUnique({ where: { id } });

  if (!item) {
    throw new HttpError(404, `Tech stack item with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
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

  return prisma.techStack.create({
    data: {
      name: input.name,
      slug,
      category: input.category,
      level: input.level ?? null,
      description: input.description ?? null,
      iconUrl: input.iconUrl ?? null,
      skills: toPrismaJson(input.skills),
      websiteUrl: input.websiteUrl ?? null,
      sortOrder: input.sortOrder ?? 0,
      isFeatured: input.isFeatured ?? false,
      isVisible: input.isVisible ?? true,
    },
  });
}

export async function updateTechStack(id: string, input: UpdateTechStackInput) {
  await getTechStackById(id, { isAdmin: true });

  let slug = input.slug;

  if (slug !== undefined) {
    slug = await resolveUniqueSlug(slug, id);
  }

  return prisma.techStack.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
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
  });
}

export async function deleteTechStack(id: string) {
  await getTechStackById(id, { isAdmin: true });
  await prisma.techStack.delete({ where: { id } });
}
