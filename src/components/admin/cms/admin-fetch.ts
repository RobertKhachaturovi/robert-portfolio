type ApiEnvelope<T> = {
  ok: boolean;
  message: string;
  data: T;
};

export class AdminApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminApiError";
  }
}

export async function adminJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers,
  });

  let body: ApiEnvelope<T> | { message?: string; ok?: boolean };
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new AdminApiError("Invalid server response");
  }

  if (!response.ok || body.ok === false) {
    throw new AdminApiError(body.message ?? "Request failed");
  }

  return (body as ApiEnvelope<T>).data;
}

export async function adminVoid(url: string, init?: RequestInit): Promise<void> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers,
  });

  const body = (await response.json()) as { ok?: boolean; message?: string };
  if (!response.ok || body.ok === false) {
    throw new AdminApiError(body.message ?? "Request failed");
  }
}

export async function uploadAdminMedia(file: File): Promise<string> {
  const form = new FormData();
  form.set("file", file);
  const data = await adminJson<{ url: string }>("/api/admin/media", {
    method: "POST",
    body: form,
  });
  return data.url;
}