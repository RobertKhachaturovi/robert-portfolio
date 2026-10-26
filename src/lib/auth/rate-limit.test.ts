import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { HttpError } from "@/src/lib/http-error";
import {
  assertLoginRateLimit,
  recordLoginFailure,
  resetLoginRateLimits,
} from "@/src/lib/auth/rate-limit";

describe("login rate limit", () => {
  beforeEach(() => {
    resetLoginRateLimits();
  });

  it("allows attempts under the failure threshold", () => {
    const email = "user@example.com";
    for (let i = 0; i < 4; i += 1) {
      recordLoginFailure(email);
    }
    assertLoginRateLimit(email);
  });

  it("blocks after max failures", () => {
    const email = "blocked@example.com";
    for (let i = 0; i < 5; i += 1) {
      recordLoginFailure(email);
    }

    assert.throws(
      () => assertLoginRateLimit(email),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 429);
        return true;
      },
    );
  });
});
