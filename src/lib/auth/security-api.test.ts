import "dotenv/config";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as createTechStack } from "@/src/app/api/tech-stack/route";
import { POST as login } from "@/src/app/api/auth/login/route";
import { HttpError } from "@/src/lib/http-error";
import { requireAdminMutation } from "@/src/lib/auth/guards";

describe("security-critical API routes", () => {
  it("rejects mutations when Origin does not match Host", async () => {
    const request = new NextRequest("http://localhost:3000/api/tech-stack", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://evil.example",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        name: "Test",
        categorySlug: "tool",
      }),
    });

    const response = await createTechStack(request);
    assert.equal(response.status, 403);
  });

  it("requireAdminMutation rejects missing Origin in production", async () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = env.NODE_ENV;
    env.NODE_ENV = "production";

    const request = new Request("http://localhost:3000/api/tech-stack", {
      method: "POST",
      headers: { host: "localhost:3000" },
    });

    await assert.rejects(
      () => requireAdminMutation(request),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 403);
        return true;
      },
    );

    env.NODE_ENV = previous;
  });

  it("rejects invalid login payload with 400", async () => {
    const request = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "content-type": "application/json",
      },
      body: JSON.stringify({ email: "not-an-email", password: "short" }),
    });

    const response = await login(request);
    assert.equal(response.status, 400);
  });
});
