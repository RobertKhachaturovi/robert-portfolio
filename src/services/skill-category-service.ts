import type { SkillCategory } from "@/generated/prisma/client";

type SkillCategoryWithCount = SkillCategory & {
  _count: { skills: number };
};

type ApiResponse<T> = {
  message: string;
  ok: boolean;
  data?: T;
};

async function parseResponse<T>(res: Response): Promise<T> {
  const data = (await res.json()) as ApiResponse<T>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.data as T;
}

export async function fetchSkillCategories() {
  const res = await fetch("/api/skill-categories");
  return parseResponse<SkillCategoryWithCount[]>(res);
}

export async function fetchSkillCategoryById(id: string) {
  const res = await fetch(`/api/skill-categories/${id}`);
  return parseResponse<SkillCategoryWithCount>(res);
}

export async function createSkillCategoryItem(
  payload: Record<string, unknown>,
) {
  const res = await fetch("/api/skill-categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<SkillCategoryWithCount>(res);
}

export async function updateSkillCategoryItem(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/skill-categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<SkillCategoryWithCount>(res);
}

export async function deleteSkillCategoryItem(id: string) {
  const res = await fetch(`/api/skill-categories/${id}`, {
    method: "DELETE",
  });

  const data = (await res.json()) as ApiResponse<undefined>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.message;
}