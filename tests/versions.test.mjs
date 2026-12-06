// Unit tests for comparing app versions (js/lib/versions.js), used by the update banner.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isNewerVersion } from "../js/lib/versions.js";

test("date + letter versions: later day or later letter is newer", () => {
  assert.equal(isNewerVersion("2026-12-06 a", "2026-12-03 a"), true);
  assert.equal(isNewerVersion("2026-12-03 b", "2026-12-03 a"), true);
  assert.equal(isNewerVersion("2026-12-03 a", "2026-12-03 a"), false);
  assert.equal(isNewerVersion("2026-12-02 z", "2026-12-03 a"), false);
});

test("the switch to MAJOR.MINOR.PATCH counts as newer, and numbers compare as numbers", () => {
  assert.equal(isNewerVersion("1.0.0", "2026-12-06 a"), true);
  assert.equal(isNewerVersion("1.0.10", "1.0.9"), true);
  assert.equal(isNewerVersion("", "1.0.0"), false);
});
