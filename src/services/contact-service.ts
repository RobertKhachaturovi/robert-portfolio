import type { Contact } from "@/generated/prisma/client";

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

export async function fetchContacts() {
  const res = await fetch("/api/contact");
  return parseResponse<Contact[]>(res);
}

export async function fetchContactById(id: string) {
  const res = await fetch(`/api/contact/${id}`);
  return parseResponse<Contact>(res);
}

export async function createContactItem(payload: Record<string, unknown>) {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<Contact>(res);
}

export async function updateContactItem(
  id: string,
  payload: Record<string, unknown>,
) {
  const res = await fetch(`/api/contact/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return parseResponse<Contact>(res);
}

export async function deleteContactItem(id: string) {
  const res = await fetch(`/api/contact/${id}`, {
    method: "DELETE",
  });

  const data = (await res.json()) as ApiResponse<undefined>;

  if (!res.ok || !data.ok) {
    throw new Error(data.message ?? "Request failed");
  }

  return data.message;
}
