// Pantry while cooking: tap an ingredient in an open recipe to see its
// Have / Low / Out chips, tap one to set it. An ingredient that isn't in
// the pantry yet is added with the status you pick. A line like "Salt and
// black pepper" gets one row of chips for each.
import { pantry, markIngredient } from "../pantryState.js";
import { ingredientTargets, STATUSES, STATUS_LABELS } from "../lib/pantry.js";
import { showToast } from "./toast.js";

let body = null;

// What one ingredient line stands for in the pantry: [{ name, item }].
function targetsFor(line) {
  return ingredientTargets(pantry.getAll(), line.dataset.ing);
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

// One row: the name, then Have / Low / Out.
function chipGroup(target, index) {
  const group = document.createElement("div");
  group.className = "ing-group";
  const label = document.createElement("span");
  label.className = "ing-chips-label";
  label.textContent = target.item ? target.name : target.name + " · not in the pantry yet";
  group.appendChild(label);

  const chips = document.createElement("div");
  chips.className = "ing-chip-row";
  for (const status of STATUSES) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "ing-chip chip-" + status;
    chip.dataset.status = status;
    chip.dataset.target = String(index);
    chip.textContent = STATUS_LABELS[status];
    chip.setAttribute("aria-label", target.name + ": " + STATUS_LABELS[status]);
    const current = Boolean(target.item) && target.item.status === status;
    chip.classList.toggle("selected", current);
    chip.setAttribute("aria-pressed", current ? "true" : "false");
    chips.appendChild(chip);
  }
  group.appendChild(chips);
  return group;
}

function openChips(line) {
  closeChips();
  const targets = targetsFor(line);
  if (!targets.length) {
    return;
  }
  const box = document.createElement("div");
  box.className = "ing-chips";
  targets.forEach((target, index) => box.appendChild(chipGroup(target, index)));
  line.appendChild(box);
  line.setAttribute("aria-expanded", "true");
  box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function choose(line, index, status) {
  const targets = targetsFor(line);
  const target = targets[index];
  if (!target) {
    return;
  }
  if (target.item && target.item.status === status) {
    if (targets.length === 1) {
      closeChips();
    }
    return;
  }
  // With several rows, the chips stay open for the next one.
  const keepOpen = targets.length > 1;
  markIngredient(target.item ? target.item.id : null, target.name, status);
  if (keepOpen) {
    openChips(line); // the pantry change redrew the labels and closed them
  }
  showToast(target.item
    ? target.name + ": " + STATUS_LABELS[status]
    : target.name + " added to the pantry as " + STATUS_LABELS[status]);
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
    const targets = ingredientTargets(items, line.dataset.ing);
    for (const target of targets) {
      if (target.item && target.item.status !== "have") {
        const status = document.createElement("span");
        status.className = "ing-status status-" + target.item.status;
        // "Salt: Low" when the line stands for more than one thing.
        status.textContent = (targets.length > 1 ? target.name + ": " : "") + STATUS_LABELS[target.item.status];
        line.appendChild(status);
      }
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
      choose(line, Number(chip.dataset.target), chip.dataset.status);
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
