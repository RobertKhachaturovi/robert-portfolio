import { HttpError } from "@/src/lib/http-error";

export function assertMutationOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return;
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!host) {
    throw new HttpError(403, "Forbidden");
  }

  if (!origin) {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    throw new HttpError(403, "Forbidden");
  }

  let originHost: string;

  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Forbidden");
  }

  if (originHost !== host) {
    throw new HttpError(403, "Forbidden");
  }
}
