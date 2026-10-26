import { HttpError } from "@/src/lib/http-error";

function expectedHosts(): string[] {
  const hosts = new Set<string>();

  if (process.env.AUTH_URL) {
    try {
      hosts.add(new URL(process.env.AUTH_URL).host);
    } catch {
      // ignore invalid AUTH_URL
    }
  }

  if (process.env.VERCEL_URL) {
    hosts.add(process.env.VERCEL_URL);
  }

  hosts.add("localhost:3000");
  hosts.add("127.0.0.1:3000");

  return [...hosts];
}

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

  const originHost = new URL(origin).host;
  const allowed = expectedHosts();

  if (originHost !== host && !allowed.includes(originHost)) {
    throw new HttpError(403, "Forbidden");
  }
}
