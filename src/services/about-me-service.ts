import type { AboutMe } from "@/generated/prisma/client";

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

export async function fetchAboutMeEntries() {
  const res = await fetch("/api/about-me");
  return parseResponse<AboutMe[]>(res);
}

export async function fetchAboutMeById(id: string) {
  const res = await fetch(`/api/about-me/${id}`);
  return parseResponse<AboutMe>(res);
}

export async function createAboutMeEntry(payload: Record<string, unknown>) {
  const res = await fetch("/api/about-me", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<AboutMe>(res);
}

export async function updateAboutMeEntry(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/about-me/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<AboutMe>(res);
}

export async function deleteAboutMeEntry(id: string) {
  const res = await fetch(`/api/about-me/${id}`, {
    method: "DELETE",
  });

  const data = (await res.json()) as ApiResponse<undefined>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.message;
}
