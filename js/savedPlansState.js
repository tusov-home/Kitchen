// Saved cooking plans, shared between both phones (their own Sheet tab,
// "saved-plans"). UI modules change them only through these functions.
import { createCollection } from "./collection.js";
import { normaliseSavedPlan, savedFromMeals, sortSaved, mealsToAdd } from "./lib/savedPlans.js";
import * as plan from "./planState.js";
import * as state from "./state.js";

export const savedPlans = createCollection("saved-plans", normaliseSavedPlan);

export function getSaved() {
  return sortSaved(savedPlans.getAll());
}

export function getSavedPlan(id) {
  return savedPlans.get(id);
}

// Saves the current plan's meals, at their servings. Returns the saved plan.
export function saveCurrentPlan() {
  const meals = plan.getMeals();
  if (meals.length === 0) {
    return null;
  }
  return savedPlans.put(savedFromMeals(meals, new Date()));
}

export function renameSaved(id, title) {
  const clean = title.trim();
  return clean ? savedPlans.update(id, { title: clean }) : null;
}

export function deleteSaved(id) {
  savedPlans.remove(id);
}

// Its meals join the current plan; what's already there stays.
// Returns { added, already, missing } (counts).
export function addSavedToPlan(id) {
  const saved = savedPlans.get(id);
  if (!saved) {
    return { added: 0, already: 0, missing: 0 };
  }
  const result = mealsToAdd(saved, (recipeId) => Boolean(state.getRecipe(recipeId)), plan.hasMeal);
  for (const meal of result.add) {
    plan.addMeal(meal.id, meal.factor);
  }
  return { added: result.add.length, already: result.already, missing: result.missing };
}
