import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError } from "@/src/lib/http-error";
import { assertMutationOrigin } from "@/src/lib/auth/origin";

function request(
  init: { method?: string; origin?: string | null; host?: string | null },
): Request {
  const headers = new Headers();
  if (init.host) {
    headers.set("host", init.host);
  }
  if (init.origin) {
    headers.set("origin", init.origin);
  }

  return new Request("http://localhost:3000/api/test", {
    method: init.method ?? "POST",
    headers,
  });
}

describe("assertMutationOrigin", () => {
  it("skips GET requests", () => {
    assertMutationOrigin(
      request({ method: "GET", host: "localhost:3000", origin: null }),
    );
  });

  it("allows matching origin and host in development", () => {
    assertMutationOrigin(
      request({
        method: "POST",
        host: "localhost:3000",
        origin: "http://localhost:3000",
      }),
    );
  });

  it("rejects spoofed localhost origin when host differs", () => {
    assert.throws(
      () =>
        assertMutationOrigin(
          request({
            method: "POST",
            host: "evil.example",
            origin: "http://localhost:3000",
          }),
        ),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 403);
        return true;
      },
    );
  });

  it("rejects mismatched origin in production", () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = env.NODE_ENV;
    env.NODE_ENV = "production";

    assert.throws(
      () =>
        assertMutationOrigin(
          request({
            method: "POST",
            host: "localhost:3000",
            origin: "http://evil.example",
          }),
        ),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 403);
        return true;
      },
    );

    env.NODE_ENV = previous;
  });
});
