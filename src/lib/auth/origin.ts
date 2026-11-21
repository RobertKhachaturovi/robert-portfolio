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

  if (originHost === host) {
    return;
  }

  if (process.env.NODE_ENV !== "production" && devHostsEquivalent(originHost, host)) {
    return;
  }

  throw new HttpError(403, "Forbidden");
}

/** Treat localhost and 127.0.0.1 as the same site in local dev. */
function devHostsEquivalent(a: string, b: string): boolean {
  return normalizeDevHost(a) === normalizeDevHost(b);
}

function normalizeDevHost(host: string): string {
  const [name, port = ""] = host.split(":");
  const normalizedName =
    name === "localhost" || name === "127.0.0.1" ? "127.0.0.1" : name.toLowerCase();
  return port ? `${normalizedName}:${port}` : normalizedName;
}
