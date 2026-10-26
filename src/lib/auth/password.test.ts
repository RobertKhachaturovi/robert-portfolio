import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "@/src/lib/auth/password";

describe("password hashing", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    assert.notEqual(hash, "correct-horse-battery-staple");
    assert.ok(await verifyPassword("correct-horse-battery-staple", hash));
    assert.equal(await verifyPassword("wrong-password", hash), false);
  });
});
