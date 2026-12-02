// Saved cooking plans, at the bottom of the cooking plan: weeks you liked,
// to add to the plan again. Tap a name to rename or delete it.
import { getSaved, getSavedPlan, renameSaved, deleteSaved, addSavedToPlan } from "../savedPlansState.js";
import * as state from "../state.js";
import { ask } from "./ask.js";
import { showToast } from "./toast.js";

const box = document.getElementById("saved-plans");
const summary = document.getElementById("saved-plans-summary");
const list = document.getElementById("saved-plans-list");
const dialog = document.getElementById("saved-dialog");
const form = document.getElementById("saved-form");
const titleInput = document.getElementById("saved-title");
const mealsLine = document.getElementById("saved-meals");
const deleteButton = document.getElementById("saved-delete");

let editingId = null;
let openedByHand = false; // the person opened or closed the list themselves

// "Ragu, Menemen and Soup" (recipes deleted since are left out).
function mealNames(saved) {
  const names = saved.meals.map((meal) => state.getRecipe(meal.id)).filter(Boolean).map((recipe) => recipe.title);
  if (names.length === 0) {
    return "These recipes are no longer in the book";
  }
  return names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

function savedRow(saved) {
  const row = document.createElement("li");
  row.className = "plan-item saved-item";

  const text = document.createElement("button");
  text.type = "button";
  text.className = "saved-text";
  text.title = "Rename or delete";
  const title = document.createElement("span");
  title.className = "plan-title";
  title.textContent = saved.title;
  const meals = document.createElement("span");
  meals.className = "saved-meals";
  meals.textContent = mealNames(saved);
  text.append(title, meals);
  text.addEventListener("click", () => openSaved(saved.id));

  const add = document.createElement("button");
  add.type = "button";
  add.className = "button saved-add";
  add.textContent = "Add";
  add.setAttribute("aria-label", "Add " + saved.title + " to the cooking plan");
  add.addEventListener("click", () => addToPlan(saved));

  row.append(text, add);
  return row;
}

function addToPlan(saved) {
  const result = addSavedToPlan(saved.id);
  const parts = [];
  if (result.added) {
    parts.push("Added " + result.added + (result.added === 1 ? " meal" : " meals"));
  }
  if (result.already) {
    parts.push(result.already + " already planned");
  }
  if (result.missing) {
    parts.push(result.missing + (result.missing === 1 ? " recipe is" : " recipes are") + " gone");
  }
  showToast(parts.length ? parts.join(" · ") : "Nothing to add");
}

// planIsEmpty: an empty plan shows the saved weeks open, as the way to start.
export function renderSavedPlans(planIsEmpty) {
  const saved = getSaved();
  box.hidden = saved.length === 0;
  summary.textContent = "Saved plans (" + saved.length + ")";
  list.replaceChildren(...saved.map(savedRow));
  if (!openedByHand) {
    box.open = planIsEmpty;
  }
}

function openSaved(id) {
  const saved = getSavedPlan(id);
  if (!saved) {
    return;
  }
  editingId = id;
  titleInput.value = saved.title;
  mealsLine.textContent = mealNames(saved);
  dialog.returnValue = "";
  dialog.showModal();
}

export function initSavedPlans() {
  summary.addEventListener("click", () => {
    openedByHand = true;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const submitter = event.submitter;
    if (submitter && submitter.value === "cancel") {
      dialog.close();
      return;
    }
    if (!form.reportValidity()) {
      return;
    }
    renameSaved(editingId, titleInput.value);
    dialog.close();
  });

  deleteButton.addEventListener("click", function () {
    const saved = getSavedPlan(editingId);
    if (!saved) {
      return;
    }
    dialog.close();
    ask("Delete the saved plan " + saved.title + "? The recipes stay in the book.", "Delete", true).then(function (yes) {
      if (yes) {
        deleteSaved(saved.id);
        showToast("Saved plan deleted");
      }
    });
  });
}
