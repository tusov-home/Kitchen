// Saved cooking plans: a week you liked, kept to cook again later.
// Pure helpers, no DOM.
//
// A saved plan: { id, title: "Week of 2 Dec", meals: [{ id, factor }],
//                 savedAt, updatedAt, deleted }
// meals hold recipe ids and their planned servings (factor 1 = as written).

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Week of 2 Dec" for the Monday of that date's week.
export function weekTitle(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return "Week of " + monday.getDate() + " " + MONTHS[monday.getMonth()];
}

function normaliseMeal(raw) {
  if (!raw || typeof raw.id !== "string" || !raw.id) {
    return null;
  }
  const factor = Number(raw.factor);
  return { id: raw.id, factor: factor > 0 ? factor : 1 };
}

export function normaliseSavedPlan(raw) {
  if (!raw || typeof raw.id !== "string" || !raw.id) {
    return null;
  }
  return {
    id: raw.id,
    title: String(raw.title || "").trim() || "Saved plan",
    meals: (Array.isArray(raw.meals) ? raw.meals : []).map(normaliseMeal).filter(Boolean),
    savedAt: Number(raw.savedAt) || Number(raw.updatedAt) || 0,
    updatedAt: Number(raw.updatedAt) || 0,
    deleted: raw.deleted === true,
  };
}

// A new saved plan (without id) from the plan's meals: [{ id, factor }].
export function savedFromMeals(meals, date) {
  return {
    title: weekTitle(date),
    meals: meals.map((meal) => ({ id: meal.id, factor: meal.factor || 1 })),
    savedAt: date.getTime(),
  };
}

// Newest first.
export function sortSaved(plans) {
  return plans.slice().sort((a, b) => b.savedAt - a.savedAt);
}

// What adding a saved plan to the current plan does. exists(id): the
// recipe still exists; inPlan(id): it's already in the plan.
// Returns { add: [{ id, factor }], already, missing } (counts).
export function mealsToAdd(saved, exists, inPlan) {
  const result = { add: [], already: 0, missing: 0 };
  for (const meal of saved.meals) {
    if (!exists(meal.id)) {
      result.missing++;
    } else if (inPlan(meal.id)) {
      result.already++;
    } else {
      result.add.push(meal);
    }
  }
  return result;
}
