// Everything that touches the device's storage: recipes, settings,
// and backup files. Other modules never use localStorage directly.
import { normaliseRecipe } from "./lib/recipes.js";

const RECIPES_KEY = "kitchen.recipes.v1";
const SETTINGS_KEY = "kitchen.settings.v1";

// Data that cannot be read must never look like "nothing there": the next save would write over it.
// Its text is put aside under "<key>.unreadable", and js/ui/saveBanner.js says so.
const ASIDE = ".unreadable";
// Keys that could not be put aside either: they are not written over until the app starts again.
const untouchable = new Set();
// What did not fit on this device: key -> the value still to be saved. The old value stays in the storage.
const unsaved = new Map();
let onUnsaved = function () {};

// listener runs when saving starts to fail and when it works again.
export function watchUnsaved(listener) {
  onUnsaved = listener;
}

export function hasUnsaved() {
  return unsaved.size > 0;
}

// The saved value, or fallback (a list or an object) when nothing is saved.
export function readJson(key, fallback) {
  if (unsaved.has(key)) {
    return unsaved.get(key); // newer than what is in the storage
  }
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch (error) {
    console.warn("Could not read " + key, error);
    untouchable.add(key);
    return fallback;
  }
  if (!raw) {
    return fallback;
  }
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object" && Array.isArray(value) === Array.isArray(fallback)) {
      return value;
    }
  } catch (error) {
    console.warn("Could not read " + key, error);
  }
  putAside(key, raw);
  return fallback;
}

function putAside(key, raw) {
  if (untouchable.has(key)) {
    return;
  }
  let copy = key + ASIDE;
  for (let n = 2; localStorage.getItem(copy) !== null; n++) {
    copy = key + ASIDE + n; // an earlier copy stays
  }
  localStorage.removeItem(key); // first, so there is room for the copy
  try {
    localStorage.setItem(copy, raw);
  } catch (error) {
    console.warn("No room for a copy of " + key, error);
    localStorage.setItem(key, raw); // back in its place: it fitted there before
    untouchable.add(key);
  }
}

// Returns whether it was saved; if not, js/ui/saveBanner.js says so.
export function writeJson(key, value) {
  const failedBefore = hasUnsaved();
  try {
    if (untouchable.has(key)) {
      throw new Error(key + " holds data that could not be read");
    }
    localStorage.setItem(key, JSON.stringify(value));
    unsaved.delete(key);
  } catch (error) {
    console.warn("Could not save " + key, error);
    unsaved.set(key, value);
  }
  if (hasUnsaved() !== failedBefore) {
    onUnsaved();
  }
  return !unsaved.has(key);
}

// Tries once more to save what did not fit. True when everything is saved.
export function saveAgain() {
  for (const [key, value] of [...unsaved]) {
    writeJson(key, value);
  }
  return !hasUnsaved();
}

// The texts put aside on this device: { storage key: text }.
export function unreadableTexts() {
  const texts = {};
  try {
    for (const key of Object.keys(localStorage)) {
      if (/^kitchen\..+\.unreadable\d*$/.test(key)) {
        texts[key] = localStorage.getItem(key);
      }
    }
  } catch (error) {
    console.warn("Could not look for unreadable data", error);
  }
  return texts;
}

export function deleteUnreadable() {
  for (const key of Object.keys(unreadableTexts())) {
    localStorage.removeItem(key);
  }
}

export function loadRecipes() {
  const list = readJson(RECIPES_KEY, []);
  return Array.isArray(list) ? list.map(normaliseRecipe).filter(Boolean) : [];
}

export function saveRecipes(recipes) {
  return writeJson(RECIPES_KEY, recipes);
}

const SHOPPING_KEY = "kitchen.shopping.v1";

export function loadShopping() {
  const list = readJson(SHOPPING_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveShopping(lists) {
  return writeJson(SHOPPING_KEY, lists);
}

// Running kitchen timers: on this phone only, never synced.
const TIMERS_KEY = "kitchen.timers.v1";

export function loadTimers() {
  const list = readJson(TIMERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveTimers(timers) {
  return writeJson(TIMERS_KEY, timers);
}

export function loadSettings() {
  // myName: who rates on this phone (each phone has its own).
  return Object.assign({ syncUrl: "", lastSync: 0, myName: "" }, readJson(SETTINGS_KEY, {}));
}

export function saveSettings(settings) {
  return writeJson(SETTINGS_KEY, settings);
}

// Asks Android Chrome not to clear our data when space runs low.
export function askPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }
}

// Downloads all recipes as a JSON file (backup).
export function exportToFile(recipes) {
  downloadJson({ app: "kitchen", version: 1, recipes: recipes }, "kitchen-recipes");
}

// Saves data as "<name>-<today>.json".
export function downloadJson(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name + "-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Reads a backup file and returns the recipes in it.
export async function importFromFile(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data.recipes;
  if (!Array.isArray(list)) {
    throw new Error("This file has no recipes in it.");
  }
  const myName = loadSettings().myName;
  return list.map((raw) => normaliseRecipe(fillImportGaps(raw, myName))).filter(Boolean);
}

// A file written by hand or by Claude may leave out technical fields.
// Fill them in so the recipe still imports: an id made from the title
// (so importing the same file twice doesn't create doubles), today's
// time, this phone's name as owner, and the title as the first line.
export function fillImportGaps(raw, myName) {
  if (!raw || typeof raw !== "object" || (!raw.title && !raw.text)) {
    return raw;
  }
  const recipe = Object.assign({}, raw);
  const title = String(recipe.title || "").trim();
  if (!recipe.id) {
    const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    recipe.id = "import-" + (slug || Date.now().toString(36));
  }
  if (!recipe.updatedAt) {
    recipe.updatedAt = Date.now();
  }
  if (!recipe.owner && myName) {
    recipe.owner = myName;
  }
  if (title && recipe.text && !String(recipe.text).trim().startsWith("#")) {
    recipe.text = "# " + title + "\n\n" + recipe.text;
  }
  if (!recipe.title && recipe.text) {
    recipe.title = String(recipe.text).split("\n")[0].replace(/^#+\s*/, "").trim();
  }
  return recipe;
}
