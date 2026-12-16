// Which recipe a swipe brings next. Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { nextAtRandom, nextInOrder } from "../js/lib/nextRecipe.js";

test("in order: the one after this, null at the end", () => {
  assert.equal(nextInOrder(["a", "b", "c"], "a"), "b");
  assert.equal(nextInOrder(["a", "b", "c"], "c"), null);
});

test("at random: the random number decides, seen ones are left out", () => {
  const ids = ["a", "b", "c", "d"];
  assert.equal(nextAtRandom(ids, new Set(["b"]), () => 0), "a");
  assert.equal(nextAtRandom(ids, new Set(["b"]), () => 0.5), "c");
  assert.equal(nextAtRandom(ids, new Set(["b"]), () => 0.999), "d");
});

test("at random: every recipe comes once, then null", () => {
  const ids = ["a", "b", "c", "d", "e"];
  const seen = new Set(["c"]);
  let next = nextAtRandom(ids, seen, Math.random);
  while (next) {
    assert.ok(!seen.has(next));
    seen.add(next);
    next = nextAtRandom(ids, seen, Math.random);
  }
  assert.equal(seen.size, ids.length);
});
