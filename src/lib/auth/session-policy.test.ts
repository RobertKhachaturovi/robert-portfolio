import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Session } from "next-auth";
import { HttpError } from "@/src/lib/http-error";
import { assertAdminSession, isAdminSession } from "@/src/lib/auth/session-policy";

function session(role: Session["user"]["role"]): Session {
  return {
    user: {
      id: "1",
      email: "user@example.com",
      role,
    },
    expires: new Date(Date.now() + 60_000).toISOString(),
  };
}

describe("assertAdminSession", () => {
  it("returns 401 when there is no session", () => {
    assert.throws(
      () => assertAdminSession(null),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 401);
        return true;
      },
    );
  });

  it("returns 403 when user is not admin", () => {
    assert.throws(
      () => assertAdminSession(session("VIEWER" as Session["user"]["role"])),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 403);
        return true;
      },
    );
  });

  it("allows admin session", () => {
    const active = assertAdminSession(session("ADMIN"));
    assert.equal(active.user.email, "user@example.com");
  });

  it("isAdminSession requires explicit ADMIN role", () => {
    assert.equal(isAdminSession(null), false);
    assert.equal(isAdminSession(session("ADMIN")), true);
    assert.equal(
      isAdminSession({
        user: { id: "1", email: "a@b.com" },
        expires: new Date().toISOString(),
      } as Session),
      false,
    );
  });
});
