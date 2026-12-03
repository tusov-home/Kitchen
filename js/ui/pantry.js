// The pantry screen: what's at home, by section, with Have/Low/Out.
import { pantry, addItem, cycleStatus, addStaples, sectionNames } from "../pantryState.js";
import { ask } from "./ask.js";
import * as shopping from "../shoppingState.js";
import { groupPantry, lowOrOut, OTHER_SECTION, STATUS_LABELS } from "../lib/pantry.js";
import { nameKey } from "../lib/shopping.js";
import { setBadge } from "./tabs.js";
import { showToast } from "./toast.js";

const restock = document.getElementById("pantry-restock");
const toShoppingButton = document.getElementById("pantry-to-shopping");
const addForm = document.getElementById("pantry-add");
const addInput = document.getElementById("pantry-add-input");
const filterBar = document.getElementById("pantry-filter");
const sections = document.getElementById("pantry-sections");
const empty = document.getElementById("pantry-empty");
const noneLow = document.getElementById("pantry-none-low");
const staplesButton = document.getElementById("pantry-staples");
const dialog = document.getElementById("pantry-dialog");
const form = document.getElementById("pantry-form");
const titleInput = document.getElementById("pantry-title");
const sectionSelect = document.getElementById("pantry-section");
const deleteButton = document.getElementById("pantry-delete");

let filter = "all"; // "all" or "low"
let editingId = null;

// The names waiting (not ticked) on the shopping list.
function namesOnList() {
  const list = shopping.getCurrent();
  return new Set(
    Object.values(list ? list.items : {})
      .filter((item) => !item.removed && !item.checked)
      .map((item) => nameKey(item.name))
  );
}

// Low or out, and not already waiting on the shopping list.
function needToBuy() {
  const onList = namesOnList();
  return lowOrOut(pantry.getAll()).filter((item) => !onList.has(nameKey(item.title)));
}

const BASKET_ICON = '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M3.5 10h17l-1.7 8.4a2 2 0 0 1-2 1.6H7.2a2 2 0 0 1-2-1.6z"/><path d="M8 10l3.2-5.5"/>'
  + '<path d="M16 10l-3.2-5.5"/><path d="M9 13.5v3.5M12 13.5v3.5M15 13.5v3.5"/></svg>';
const CHECK_ICON = '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// A low or out item: a basket that puts just this one on the shopping
// list. Once it's there, a tick shows instead.
function basketButton(item) {
  const onList = namesOnList().has(nameKey(item.title));
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pantry-basket" + (onList ? " on-list" : "");
  button.innerHTML = onList ? CHECK_ICON : BASKET_ICON;
  button.title = onList ? "On the shopping list" : "Add to the shopping list";
  button.setAttribute("aria-label", item.title + (onList ? " is on the shopping list" : ": add to the shopping list"));
  button.setAttribute("aria-pressed", onList ? "true" : "false");
  button.addEventListener("click", function () {
    if (shopping.addOwnItem(item.title, { pantryId: item.id })) {
      showToast(item.title + " added to the shopping list");
    } else {
      showToast(item.title + " is already on the shopping list");
    }
  });
  return button;
}

export function renderPantryBadge() {
  setBadge("pantry-count", lowOrOut(pantry.getAll()).length);
}

// One pantry line: the name (tap to rename, move or delete) and its
// Have / Low / Out button. Also used in the search on the recipes page.
export function itemRow(item) {
  const row = document.createElement("li");
  row.className = "pantry-item status-" + item.status;

  const name = document.createElement("button");
  name.type = "button";
  name.className = "pantry-name";
  name.textContent = item.title;
  name.title = "Rename, move or delete";
  name.addEventListener("click", () => openItem(item.id));

  const status = document.createElement("button");
  status.type = "button";
  status.className = "status-pill";
  status.textContent = STATUS_LABELS[item.status];
  status.title = "Tap to change: Have → Low → Out";
  status.setAttribute("aria-label", item.title + ": " + STATUS_LABELS[item.status] + ". Tap to change.");
  status.addEventListener("click", () => cycleStatus(item.id));

  if (item.status === "have") {
    row.append(name, status);
  } else {
    row.append(name, basketButton(item), status);
  }
  return row;
}

export function renderPantry() {
  document.title = "Pantry · Kitchen";
  const all = pantry.getAll();
  const shown = filter === "low" ? lowOrOut(all) : all;

  const toBuy = needToBuy();
  restock.hidden = toBuy.length === 0;
  toShoppingButton.textContent = "Restock: add " + toBuy.length + " to shopping";

  for (const button of filterBar.querySelectorAll("button[data-filter]")) {
    const on = button.dataset.filter === filter;
    button.classList.toggle("selected", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }
  filterBar.hidden = all.length === 0;

  sections.replaceChildren();
  for (const group of groupPantry(shown, sectionNames())) {
    const section = document.createElement("section");
    section.className = "shop-section";
    const heading = document.createElement("h2");
    heading.textContent = group.section;
    const list = document.createElement("ul");
    list.className = "shop-items";
    for (const item of group.items) {
      list.appendChild(itemRow(item));
    }
    section.append(heading, list);
    sections.appendChild(section);
  }

  empty.hidden = all.length > 0;
  noneLow.hidden = !(all.length > 0 && filter === "low" && shown.length === 0);
  renderPantryBadge();
}

function openItem(id) {
  const item = pantry.get(id);
  if (!item) {
    return;
  }
  editingId = id;
  titleInput.value = item.title;
  // Built here, as the categories can change.
  const names = sectionNames();
  sectionSelect.replaceChildren(...names.map((name) => new Option(name, name)));
  sectionSelect.value = names.includes(item.section) ? item.section : OTHER_SECTION;
  dialog.returnValue = "";
  dialog.showModal();
}

// The pantry's bottom bar works like the search on the recipes page:
// typing shows matching pantry items and recipes; + or Enter adds the text.
export function focusPantryAdd() {
  addInput.focus();
  addInput.select();
}

export function getPantrySearch() {
  return addInput.value.trim();
}

export function clearPantrySearch() {
  addInput.value = "";
}

// onSearch: called on every change of the text (main.js opens or closes
// the results sheet).
export function initPantry(onSearch) {
  addInput.addEventListener("input", () => onSearch(getPantrySearch()));

  addForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!getPantrySearch()) {
      addInput.focus();
      return;
    }
    const before = pantry.getAll().length;
    const item = addItem(addInput.value);
    if (item && pantry.getAll().length === before) {
      showToast(item.title + " is already in the pantry");
    } else if (item) {
      showToast(item.title + " added to " + item.section);
    }
    addInput.value = "";
    onSearch(""); // closes the results, back to the pantry
  });

  filterBar.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-filter]");
    if (button) {
      filter = button.dataset.filter;
      renderPantry();
    }
  });

  toShoppingButton.addEventListener("click", function () {
    let added = 0;
    for (const item of needToBuy()) {
      if (shopping.addOwnItem(item.title, { pantryId: item.id })) {
        added++;
      }
    }
    showToast("Added " + added + " to the shopping list");
  });

  staplesButton.addEventListener("click", function () {
    const added = addStaples();
    showToast("Added " + added + " staples. Delete what you don't keep.");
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
    pantry.update(editingId, { title: titleInput.value.trim(), section: sectionSelect.value });
    dialog.close();
  });

  deleteButton.addEventListener("click", function () {
    const item = pantry.get(editingId);
    if (!item) {
      return;
    }
    ask("Remove " + item.title + " from the pantry?", "Remove", true).then(function (yes) {
      if (yes) {
        pantry.remove(item.id);
        dialog.close();
      }
    });
  });
}
