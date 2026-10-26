import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loginBodySchema } from "@/src/lib/auth/schemas";

describe("loginBodySchema", () => {
  it("rejects invalid input", () => {
    const result = loginBodySchema.safeParse({ email: "not-email", password: "" });
    assert.equal(result.success, false);
  });

  it("accepts valid credentials payload", () => {
    const result = loginBodySchema.safeParse({
      email: "admin@example.com",
      password: "valid-password-here",
    });
    assert.equal(result.success, true);
  });
});
