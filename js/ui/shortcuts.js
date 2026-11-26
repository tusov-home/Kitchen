// All keyboard shortcuts live here, in one table.
// "where" says on which screen a shortcut works: list, recipe, edit or any.
// "whileTyping: true" means it also works inside text boxes.
const SHORTCUTS = [
  { keys: "n", label: "N", action: "addRecipe", where: ["list", "browse", "recipe"], text: "Add recipe" },
  { keys: "/", label: "/", action: "focusSearch", where: ["list", "browse"], text: "Search" },
  { keys: "a", label: "A", action: "toggleMeals", where: ["list", "browse"], text: "Open / close meals" },
  { keys: "s", label: "S", action: "toggleSauces", where: ["list", "browse"], text: "Open / close sauces & condiments" },
  { keys: "f", label: "F", action: "toggleFilters", where: ["list", "browse"], text: "Show / hide filters" },
  { keys: "i", label: "I", action: "toggleSuggestion", where: ["list"], text: "Suggest something / put it away" },
  { keys: "t", label: "T / K", action: "suggestT", where: ["list"], text: "Suggestions: whose recipes" },
  { keys: "k", action: "suggestK", where: ["list"] },
  { keys: "e", label: "E", action: "editRecipe", where: ["recipe"], text: "Edit recipe (your own)" },
  { keys: "c", label: "C", action: "copyRecipe", where: ["recipe"], text: "Make my copy" },
  { keys: "arrowright", label: "→", action: "nextRecipe", where: ["recipe"], text: "Next recipe" },
  { keys: "arrowleft", label: "←", action: "addAndNext", where: ["recipe"], text: "Add to the plan, then next" },
  { keys: "p", label: "P", action: "togglePlan", where: ["recipe"], text: "Add to / take out of the plan" },
  { keys: "p", action: "openPlan", where: ["list", "browse"] },
  { keys: "i", label: "I", action: "jumpIngredients", where: ["recipe"], text: "Jump to ingredients" },
  { keys: "m", label: "M", action: "jumpMethod", where: ["recipe"], text: "Jump to method" },
  { keys: "ctrl+s", label: "Ctrl+S", action: "save", where: ["edit"], whileTyping: true, text: "Save recipe" },
  { keys: "escape", label: "Esc", action: "back", where: ["list", "browse", "recipe", "plan", "edit", "shopping", "pantry", "projects", "project", "settings"], whileTyping: true, text: "Back / cancel" },
  { keys: "arrowleft", label: "← / →", action: "previousTab", where: ["list", "shopping", "pantry", "projects", "settings"], text: "Previous / next page" },
  { keys: "arrowright", action: "nextTab", where: ["list", "shopping", "pantry", "projects", "settings"] },
  { keys: "n", label: "N or /", action: "focusPantryAdd", where: ["pantry"], text: "Pantry: search or add an item" },
  { keys: "/", action: "focusPantryAdd", where: ["pantry"] },
  { keys: "c", label: "C", action: "openSections", where: ["pantry"], text: "Pantry: edit categories" },
  { keys: "n", label: "N", action: "addProject", where: ["projects"], text: "Projects: add a project" },
  { keys: "e", label: "E", action: "editProject", where: ["project"], text: "Project: edit" },
  { keys: "l", label: "L", action: "openShopping", where: ["list", "browse", "recipe"], text: "Open shopping list" },
  { keys: "x", label: "X", action: "dismissAlarms", where: ["any"], text: "Timers: stop the alarm" },
  { keys: "?", label: "?", action: "showHelp", where: ["any"], text: "Show this list" },
];

function isTyping(target) {
  const tag = target.tagName;
  // A ticked checkbox keeps the focus, but nothing is being typed there.
  if (tag === "INPUT" && (target.type === "checkbox" || target.type === "radio")) {
    return false;
  }
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

// Turns a key press into "ctrl+s", "n", "escape", "?" …
// Cmd on a Mac counts as Ctrl.
function keyName(event) {
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    return "ctrl+" + key;
  }
  if (event.altKey) {
    return "alt+" + key;
  }
  return key;
}

function fillHelpTable() {
  const table = document.getElementById("shortcut-table");
  table.replaceChildren();
  for (const shortcut of SHORTCUTS) {
    // Extra keys for the same action (e.g. 2–5) have no label of their own.
    if (!shortcut.label) {
      continue;
    }
    const row = table.insertRow();
    const keyCell = row.insertCell();
    const kbd = document.createElement("kbd");
    kbd.textContent = shortcut.label;
    keyCell.appendChild(kbd);
    row.insertCell().textContent = shortcut.text;
  }
}

// actions: { addRecipe: fn, ... }
// getScreen: function returning "list", "recipe" or "edit"
export function initShortcuts(actions, getScreen) {
  fillHelpTable();

  document.addEventListener("keydown", function (event) {
    // Let open dialogs handle their own keys (Esc closes them).
    if (document.querySelector("dialog[open]")) {
      return;
    }
    const name = keyName(event);
    const typing = isTyping(event.target);
    const screen = getScreen();

    for (const shortcut of SHORTCUTS) {
      if (shortcut.keys !== name) {
        continue;
      }
      if (typing && !shortcut.whileTyping) {
        continue;
      }
      if (!shortcut.where.includes("any") && !shortcut.where.includes(screen)) {
        continue;
      }
      event.preventDefault();
      actions[shortcut.action]();
      return;
    }
  });
}
