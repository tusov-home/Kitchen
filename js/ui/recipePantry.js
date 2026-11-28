// Pantry while cooking: tap an ingredient in an open recipe to see its
// Have / Low / Out chips, tap one to set it. An ingredient that isn't in
// the pantry yet is added with the status you pick.
import { pantry, markIngredient } from "../pantryState.js";
import { matchPantryItem, ingredientName, STATUSES, STATUS_LABELS } from "../lib/pantry.js";
import { showToast } from "./toast.js";

let body = null;

// The pantry item for one ingredient line, or null.
function itemFor(line) {
  return matchPantryItem(pantry.getAll(), line.dataset.ing);
}

function closeChips() {
  for (const open of body.querySelectorAll(".ing-chips")) {
    const line = open.closest("li.ing");
    open.remove();
    if (line) {
      line.setAttribute("aria-expanded", "false");
    }
  }
}

function openChips(line) {
  closeChips();
  const item = itemFor(line);
  const name = item ? item.title : ingredientName(line.dataset.ing);
  if (!name) {
    return;
  }

  const box = document.createElement("div");
  box.className = "ing-chips";
  const label = document.createElement("span");
  label.className = "ing-chips-label";
  label.textContent = item ? name : name + " · not in the pantry yet";
  box.appendChild(label);

  const chips = document.createElement("div");
  chips.className = "ing-chip-row";
  for (const status of STATUSES) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "ing-chip chip-" + status;
    chip.dataset.status = status;
    chip.textContent = STATUS_LABELS[status];
    const current = item && item.status === status;
    chip.classList.toggle("selected", Boolean(current));
    chip.setAttribute("aria-pressed", current ? "true" : "false");
    chips.appendChild(chip);
  }
  box.appendChild(chips);

  line.appendChild(box);
  line.setAttribute("aria-expanded", "true");
  box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function choose(line, status) {
  const item = itemFor(line);
  const name = item ? item.title : ingredientName(line.dataset.ing);
  if (item && item.status === status) {
    closeChips();
    return;
  }
  // Changing the pantry redraws the lines (main.js), which closes the chips.
  markIngredient(item ? item.id : null, name, status);
  showToast(item ? name + ": " + STATUS_LABELS[status] : name + " added to the pantry as " + STATUS_LABELS[status]);
}

// After the recipe is drawn, and whenever the pantry changes: a small
// label on lines that are low or out, and a hint above the list.
export function decorateIngredients() {
  if (!body) {
    return;
  }
  const items = pantry.getAll();
  body.querySelectorAll(".ing-status, .ing-chips, .ing-hint").forEach((node) => node.remove());
  const lines = body.querySelectorAll("li.ing");
  for (const line of lines) {
    line.tabIndex = 0;
    line.setAttribute("role", "button");
    line.setAttribute("aria-expanded", "false");
    const item = matchPantryItem(items, line.dataset.ing);
    if (item && item.status !== "have") {
      const status = document.createElement("span");
      status.className = "ing-status status-" + item.status;
      status.textContent = STATUS_LABELS[item.status];
      line.appendChild(status);
    }
  }
  if (lines.length) {
    const hint = document.createElement("p");
    hint.className = "ing-hint";
    hint.textContent = "Running low? Tap an ingredient.";
    lines[0].parentElement.before(hint);
  }
}

export function initRecipePantry(recipeBody) {
  body = recipeBody;

  body.addEventListener("click", function (event) {
    // Timers and links inside a line keep working as before.
    if (event.target.closest(".time-link, a")) {
      return;
    }
    const chip = event.target.closest(".ing-chip");
    const line = event.target.closest("li.ing");
    if (chip && line) {
      choose(line, chip.dataset.status);
    } else if (event.target.closest(".ing-chips")) {
      return; // a tap beside the chips
    } else if (line && line.getAttribute("aria-expanded") === "true") {
      closeChips();
    } else if (line) {
      openChips(line);
    }
  });

  // Laptop: Enter or Space on a focused line opens or closes it.
  body.addEventListener("keydown", function (event) {
    const line = event.target;
    if (!line.matches || !line.matches("li.ing") || (event.key !== "Enter" && event.key !== " ")) {
      return;
    }
    event.preventDefault();
    if (line.getAttribute("aria-expanded") === "true") {
      closeChips();
    } else {
      openChips(line);
      const first = line.querySelector(".ing-chip.selected") || line.querySelector(".ing-chip");
      if (first) {
        first.focus();
      }
    }
  });
}
