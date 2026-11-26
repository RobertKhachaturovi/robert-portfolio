import { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/http-error";
import { resolvePublicIsVisibleFilter } from "@/lib/auth/visibility-policy";
import type {
  CreateProjectInput,
  ListProjectQuery,
  UpdateProjectInput,
} from "@/lib/project/schemas";
import { slugify } from "@/lib/tech-stack/slug";

function toPrismaJson(
  value: CreateProjectInput["techStack"] | UpdateProjectInput["techStack"],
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
    const existing = await prisma.project.findUnique({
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
  query: ListProjectQuery,
  isAdmin: boolean,
): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {};

  if (query.status !== undefined) {
    where.status = query.status;
  }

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

export async function listProjects(
  query: ListProjectQuery,
  options: { isAdmin: boolean },
) {
  return prisma.project.findMany({
    where: buildListWhere(query, options.isAdmin),
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function getProjectById(id: string, options: { isAdmin: boolean }) {
  const item = await prisma.project.findUnique({ where: { id } });

  if (!item) {
    throw new HttpError(404, `Project with id ${id} does not exist`);
  }

  if (!options.isAdmin && !item.isVisible) {
    throw new HttpError(404, `Project with id ${id} does not exist`);
  }

  return item;
}

export async function createProject(input: CreateProjectInput) {
  const baseSlug = input.slug ?? slugify(input.title);

  if (!baseSlug) {
    throw new HttpError(400, "Could not generate a valid slug from title");
  }

  const slug = await resolveUniqueSlug(baseSlug);

  return prisma.project.create({
    data: {
      title: input.title,
      slug,
      description: input.description,
      imageUrl: input.imageUrl ?? null,
      galleryUrls: toPrismaJson(input.galleryUrls),
      liveUrl: input.liveUrl ?? null,
      githubUrl: input.githubUrl ?? null,
      techStack: toPrismaJson(input.techStack),
      category: input.category ?? null,
      status: input.status,
      isFeatured: input.isFeatured ?? false,
      isVisible: input.isVisible ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  await getProjectById(id, { isAdmin: true });

  let slug = input.slug;

  if (slug !== undefined) {
    slug = await resolveUniqueSlug(slug, id);
  }

  return prisma.project.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(slug !== undefined ? { slug } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      ...(input.galleryUrls !== undefined
        ? { galleryUrls: toPrismaJson(input.galleryUrls) }
        : {}),
      ...(input.liveUrl !== undefined ? { liveUrl: input.liveUrl } : {}),
      ...(input.githubUrl !== undefined ? { githubUrl: input.githubUrl } : {}),
      ...(input.techStack !== undefined
        ? { techStack: toPrismaJson(input.techStack) }
        : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
}

export async function deleteProject(id: string) {
  await getProjectById(id, { isAdmin: true });
  await prisma.project.delete({ where: { id } });
}
