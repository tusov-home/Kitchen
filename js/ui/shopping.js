// The shopping list screen: items by shop section, tick off as you shop.
import * as shopping from "../shoppingState.js";
import { ask } from "./ask.js";
import { groupBySection, itemLabel, progress, recipesLeft } from "../lib/shopping.js";
import { showToast } from "./toast.js";
import { pantry } from "../pantryState.js";
import { ingredientTargets, STATUS_LABELS } from "../lib/pantry.js";

// The section for things you probably have at home.
const CHECK_SECTION = "Check you have";

const recipesLine = document.getElementById("shop-recipes");
const progressBox = document.getElementById("shop-progress");
const progressText = document.getElementById("shop-progress-text");
const progressFill = document.getElementById("shop-progress-fill");
const addForm = document.getElementById("shop-add");
const addInput = document.getElementById("shop-add-input");
const sections = document.getElementById("shop-sections");
const empty = document.getElementById("shop-empty");
const footer = document.getElementById("shop-footer");
const tickedBox = document.getElementById("shop-ticked");
const tickedLabel = document.getElementById("shop-ticked-label");
const tickedItems = document.getElementById("shop-ticked-items");
const removeTickedButton = document.getElementById("shop-remove-ticked");
const deleteButton = document.getElementById("shop-delete");
const cartCount = document.getElementById("cart-count");

// The little number on the Shopping tab: items still to buy.
export function renderCartCount() {
  const list = shopping.getCurrent();
  const p = list ? progress(list.items) : { done: 0, total: 0 };
  const left = p.total - p.done;
  cartCount.hidden = left === 0;
  cartCount.textContent = left > 99 ? "99+" : String(left);
}

// What the pantry says now, as small labels: "Have", or "Salt: Have" and
// "Black pepper: Low" for a line naming two things. Live, so a status you
// changed while cooking shows here too.
function pantryLabels(item) {
  const targets = ingredientTargets(pantry.getAll(), item.name);
  return targets.map(function (target) {
    const label = document.createElement("span");
    const status = target.item ? target.item.status : "none";
    label.className = "ing-status shop-status status-" + status;
    const text = target.item ? STATUS_LABELS[status] : "Not in pantry";
    label.textContent = targets.length > 1 ? target.name + ": " + text : text;
    return label;
  });
}

// showPantry: in "Check you have", the pantry status takes the place of
// the plain "In your pantry" note.
function itemRow(key, item, showPantry) {
  const row = document.createElement("li");
  row.className = "shop-item" + (item.checked ? " checked" : "");

  const label = document.createElement("label");
  label.className = "shop-check";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = item.checked;
  box.addEventListener("change", () => shopping.toggleItem(key));
  const text = document.createElement("span");
  text.className = "shop-text";
  const name = document.createElement("span");
  name.className = "shop-name";
  name.textContent = itemLabel(item);
  text.appendChild(name);
  const labels = showPantry ? pantryLabels(item) : [];
  const notes = (item.inPantry && !showPantry ? ["In your pantry"] : []).concat(item.sources);
  if (notes.length || labels.length) {
    const from = document.createElement("span");
    from.className = "shop-from";
    from.append(...labels);
    if (notes.length) {
      from.append((labels.length ? " " : "") + notes.join(" · "));
    }
    text.appendChild(from);
  }
  label.append(box, text);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "shop-remove";
  remove.textContent = "×";
  remove.title = "Remove (e.g. already have it)";
  remove.setAttribute("aria-label", "Remove " + itemLabel(item));
  remove.addEventListener("click", () => shopping.removeItem(key));

  row.append(label, remove);
  return row;
}

export function renderShopping() {
  document.title = "Shopping list · Kitchen";
  const list = shopping.getCurrent();
  const groups = list ? groupBySection(list.items) : [];
  const p = list ? progress(list.items) : { done: 0, total: 0 };

  // Which recipes it's for: "For: Ragu (2) · Menemen (2)"
  // Only recipes with something left to buy; finished ones drop out.
  const recipes = recipesLeft(list);
  recipesLine.textContent = recipes.length
    ? "For: " + recipes.map((r) => r.title + (r.servings ? " (" + r.servings + ")" : "")).join(" · ")
    : "";
  // An empty list says so on its own; the old "For:" line would be noise.
  recipesLine.hidden = recipes.length === 0 || p.total === 0;

  progressBox.hidden = p.total === 0;
  progressText.textContent = p.done + " of " + p.total + " ticked";
  progressFill.style.width = (p.total ? Math.round((p.done / p.total) * 100) : 0) + "%";

  // Only what's left to buy stays in view; ticked things fold away below.
  sections.replaceChildren();
  tickedItems.replaceChildren();
  for (const group of groups) {
    for (const entry of group.entries.filter((item) => item.item.checked)) {
      tickedItems.appendChild(itemRow(entry.key, entry.item));
    }
    const left = group.entries.filter((item) => !item.item.checked);
    if (left.length === 0) {
      continue;
    }
    const section = document.createElement("section");
    section.className = "shop-section";
    const heading = document.createElement("h2");
    heading.textContent = group.section;
    const items = document.createElement("ul");
    items.className = "shop-items";
    for (const entry of left) {
      items.appendChild(itemRow(entry.key, entry.item, group.section === CHECK_SECTION));
    }
    section.append(heading, items);
    sections.appendChild(section);
  }
  tickedBox.hidden = p.done === 0;
  tickedLabel.textContent = "Ticked (" + p.done + ")";

  empty.hidden = p.total > 0;
  footer.hidden = p.total === 0;
  removeTickedButton.disabled = p.done === 0;
  renderCartCount();
}

export function initShopping() {
  addForm.addEventListener("submit", function (event) {
    event.preventDefault();
    shopping.addOwnItem(addInput.value);
    addInput.value = "";
    addInput.focus();
  });
  removeTickedButton.addEventListener("click", function () {
    const count = shopping.removeTicked();
    if (count) {
      showToast("Removed " + count + " ticked");
    }
  });
  deleteButton.addEventListener("click", function () {
    ask("Clear the whole shopping list? This also clears it on the other phone.", "Start over", true).then(function (yes) {
      if (yes) {
        shopping.deleteCurrent();
      }
    });
  });
}
