import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolvePublicIsVisibleFilter } from "@/src/lib/auth/visibility-policy";

describe("resolvePublicIsVisibleFilter", () => {
  it("forces visible-only for public callers", () => {
    assert.equal(resolvePublicIsVisibleFilter(false, false), true);
    assert.equal(resolvePublicIsVisibleFilter(false, undefined), true);
  });

  it("allows admin to filter by visibility", () => {
    assert.equal(resolvePublicIsVisibleFilter(true, false), false);
    assert.equal(resolvePublicIsVisibleFilter(true, undefined), undefined);
  });
});
