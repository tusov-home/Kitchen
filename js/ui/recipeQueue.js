// Which recipe comes next when you swipe through recipes. From a list of
// recipes: a random one you haven't seen since opening the list's recipe, or
// the list's own order (Settings → Swiping left shows). The cooking plan
// always keeps its order.
import * as state from "../state.js";
import * as storage from "../storage.js";
import { kindOf } from "../lib/recipes.js";
import { nextAtRandom, nextInOrder } from "../lib/nextRecipe.js";

let queue = [];
let seen = new Set();
let keepOrder = false;
let lastPicked = null; // what the last swipe brought

export function getSwipeOrder() {
  return storage.loadSettings().swipeOrder === "list" ? "list" : "random";
}

export function setSwipeOrder(order) {
  storage.saveSettings(Object.assign(storage.loadSettings(), { swipeOrder: order }));
}

// options.keepOrder: never random, whatever the setting says.
export function setQueue(ids, options) {
  queue = ids;
  seen = new Set();
  keepOrder = Boolean(options && options.keepOrder);
}

// Opened some other way (a link, a reload): the same kind, A–Z.
function fallbackQueue(id) {
  const current = state.getRecipe(id);
  if (!current) {
    return [];
  }
  return state.getRecipes()
    .filter((recipe) => kindOf(recipe) === kindOf(current))
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((recipe) => recipe.id);
}

// The next recipe that still exists, or null at the end.
export function nextRecipeId(id) {
  if (!queue.includes(id)) {
    setQueue(fallbackQueue(id));
  }
  if (id !== lastPicked) {
    seen = new Set(); // not reached by swiping: a new round starts here
  }
  seen.add(id);
  // The current one stays in, even if just deleted: it marks the place.
  const ids = queue.filter((other) => other === id || state.getRecipe(other));
  const inOrder = keepOrder || getSwipeOrder() === "list";
  lastPicked = inOrder ? nextInOrder(ids, id) : nextAtRandom(ids, seen, Math.random);
  return lastPicked;
}
