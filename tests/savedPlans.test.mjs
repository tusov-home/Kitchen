// Unit tests for saved cooking plans. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { weekTitle, normaliseSavedPlan, savedFromMeals, sortSaved, mealsToAdd } from "../js/lib/savedPlans.js";

test("a saved plan is named after the Monday of its week", () => {
  assert.equal(weekTitle(new Date(2026, 11, 2)), "Week of 30 Nov"); // a Wednesday
  assert.equal(weekTitle(new Date(2026, 10, 30)), "Week of 30 Nov"); // the Monday itself
  assert.equal(weekTitle(new Date(2026, 11, 6)), "Week of 30 Nov"); // Sunday
  assert.equal(weekTitle(new Date(2026, 11, 7)), "Week of 7 Dec");
});

test("saved plans are cleaned up", () => {
  assert.equal(normaliseSavedPlan(null), null);
  assert.equal(normaliseSavedPlan({ title: "x" }), null);
  const plan = normaliseSavedPlan({ id: "a", title: " ", meals: [{ id: "r1", factor: 2 }, { factor: 1 }, { id: "r2", factor: -1 }], updatedAt: 5 });
  assert.equal(plan.title, "Saved plan");
  assert.deepEqual(plan.meals, [{ id: "r1", factor: 2 }, { id: "r2", factor: 1 }]);
  assert.equal(plan.savedAt, 5);
  assert.equal(plan.deleted, false);
});

test("a plan is saved with its servings, newest first", () => {
  const saved = savedFromMeals([{ id: "r1", factor: 2, cooked: true }, { id: "r2" }], new Date(2026, 11, 2));
  assert.deepEqual(saved.meals, [{ id: "r1", factor: 2 }, { id: "r2", factor: 1 }]);
  assert.equal(saved.title, "Week of 30 Nov");
  const sorted = sortSaved([{ id: "old", savedAt: 1 }, { id: "new", savedAt: 9 }]);
  assert.deepEqual(sorted.map((p) => p.id), ["new", "old"]);
});

test("adding a saved plan skips what's planned and what's gone", () => {
  const saved = { meals: [{ id: "a", factor: 2 }, { id: "b", factor: 1 }, { id: "gone", factor: 1 }] };
  const result = mealsToAdd(saved, (id) => id !== "gone", (id) => id === "b");
  assert.deepEqual(result, { add: [{ id: "a", factor: 2 }], already: 1, missing: 1 });
});
