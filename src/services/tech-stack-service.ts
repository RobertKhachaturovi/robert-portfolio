import type { TechStack } from "@/generated/prisma/client";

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

export async function fetchTechStacks() {
  const res = await fetch("/api/tech-stack");
  return parseResponse<TechStack[]>(res);
}

export async function fetchTechStackById(id: string) {
  const res = await fetch(`/api/tech-stack/${id}`);
  return parseResponse<TechStack>(res);
}

export async function createTechStackItem(
  payload: Record<string, unknown>,
) {
  const res = await fetch("/api/tech-stack", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<TechStack>(res);
}

export async function updateTechStackItem(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/tech-stack/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<TechStack>(res);
}

export async function deleteTechStackItem(id: string) {
  const res = await fetch(`/api/tech-stack/${id}`, {
    method: "DELETE",
  });

  const data = (await res.json()) as ApiResponse<undefined>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.message;
}
