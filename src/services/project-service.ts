import type { Project } from "@/generated/prisma/client";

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

export async function fetchProjects() {
  const res = await fetch("/api/projects");
  return parseResponse<Project[]>(res);
}

export async function fetchProjectById(id: string) {
  const res = await fetch(`/api/projects/${id}`);
  return parseResponse<Project>(res);
}

export async function createProjectItem(payload: Record<string, unknown>) {
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<Project>(res);
}

export async function updateProjectItem(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/projects/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<Project>(res);
}

export async function deleteProjectItem(id: string) {
  const res = await fetch(`/api/projects/${id}`, {
    method: "DELETE",
  });

  const data = (await res.json()) as ApiResponse<undefined>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.message;
}
