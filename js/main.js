// Starts the app and wires the modules together.
import { APP_VERSION } from "./version.js";

window.APP_VERSION = APP_VERSION; // for the error log (js/errors.js)
import * as state from "./state.js";
import * as sync from "./sync.js";
import { parseRoute, trackHistory, go, goBack, stillClosing, getDepth, closeTo, closeToList } from "./ui/router.js";
import { initList, renderList, focusSearch, toggleFilters, openFilters, setBrowse, getBrowse, getSearch, clearSearch } from "./ui/list.js";
import { initRecipe, renderRecipe, canEditCurrent, swipeRecipe, showNextRecipe, addAndContinue, togglePlan } from "./ui/recipe.js";
import { showToast } from "./ui/toast.js";
import { initUpdateCheck } from "./update.js";
import { initPlan, renderPlan } from "./ui/plan.js";
import { plans } from "./planState.js";
import { initRecipeJump, jumpTo } from "./ui/recipeJump.js";
import { initHaptics } from "./ui/haptics.js";
import { initAsk } from "./ui/ask.js";
import { initName } from "./ui/name.js";
import { initEditor, openEditor, saveFromEditor, cancelEditor, readDraft, discardDraft } from "./ui/editor.js";
import { initSettings, setSettingsStatus, renderSettings } from "./ui/settings.js";
import { keepScreenOn } from "./ui/screenAwake.js";
import { initTimers, dismissAlarms } from "./ui/timers.js";
import { initShortcuts } from "./ui/shortcuts.js";
import { initPwa, onInstallAvailable, install } from "./pwa.js";
import * as shoppingState from "./shoppingState.js";
import { initShopping, renderShopping, renderCartCount } from "./ui/shopping.js";
import { initDialogPull } from "./ui/dialogPull.js";
import { initTabs, renderTabs, setSheetOwner, goToTab, stepTab, onRecipeSwipe, closeRecipeSheet, isSheet } from "./ui/tabs.js";
import { pantry, pantrySections } from "./pantryState.js";
import { initPantry, renderPantry, renderPantryBadge, focusPantryAdd, getPantrySearch, clearPantrySearch } from "./ui/pantry.js";
import { initPantrySections, openSections } from "./ui/pantrySections.js";
import { initParallax } from "./ui/parallax.js";
import { applyLightLook } from "./ui/lightLook.js";
import { decorateIngredients } from "./ui/recipePantry.js";
import { savedPlans } from "./savedPlansState.js";

const views = {
  list: document.getElementById("view-list"),
  recipe: document.getElementById("view-recipe"),
  edit: document.getElementById("view-edit"),
  shopping: document.getElementById("view-shopping"),
  pantry: document.getElementById("view-pantry"),
  plan: document.getElementById("view-plan"),
  browse: document.getElementById("view-browse"),
  settings: document.getElementById("view-settings"),
};
const searchInput = document.getElementById("search");
const pantrySearchInput = document.getElementById("pantry-add-input");
const brand = document.getElementById("brand");
const brandMark = document.getElementById("brand-mark");

let current = { screen: "list", id: null };

// The sheet a recipe was opened from (a list or the plan), which closing
// the recipe returns to: { screen, hash, depth } or null.
let under = null;

const BROWSE_HASH = { meal: "#/meals", sauce: "#/sauces", search: "#/search", pantry: "#/pantry/search" };

// Search results from the pantry's bar lie on the pantry page, and so does
// a recipe opened from them.
function onPantryPage(screen) {
  if (screen === "browse") {
    return current.id === "pantry";
  }
  return screen === "recipe" && Boolean(under) && under.hash === BROWSE_HASH.pantry;
}

function showView(screen) {
  for (const name in views) {
    views[name].hidden = name !== screen;
  }
  // Sheets lie on top of the recipes page, which stays underneath; a recipe
  // can also lie on the sheet it was opened from.
  if (isSheet(screen)) {
    views[onPantryPage(screen) ? "pantry" : "list"].hidden = false;
  }
  if (screen === "recipe" && under) {
    views[under.screen].hidden = false;
  }
}

// Remembers which sheet lies under a recipe, as it opens.
function trackUnder(cameFrom) {
  if (cameFrom === "plan" || cameFrom === "browse") {
    under = { screen: cameFrom, hash: cameFrom === "plan" ? "#/plan" : BROWSE_HASH[getBrowse()], depth: getDepth() - 1 };
  } else if (cameFrom !== "recipe" && cameFrom !== "edit") {
    under = null;
  }
}

// Closes the top sheet: a recipe goes back to the sheet under it, anything
// else back to the recipes page.
function closeSheet() {
  if (current.screen === "recipe" && under) {
    closeTo(under.depth, under.screen, under.hash);
  } else if (current.screen === "browse" && getBrowse() === "pantry") {
    closeToPantry();
  } else {
    closeToList();
  }
}

function sheetLandsHome() {
  return !(current.screen === "recipe" && under);
}

// Typing in the search box opens the results sheet; emptying it closes it.
function onSearch(text) {
  if (text && current.screen === "list") {
    go("#/search");
  } else if (!text && current.screen === "browse" && getBrowse() === "search") {
    closeToList();
  }
}

function closeToPantry() {
  closeTo(Math.max(0, getDepth() - 1), "pantry", "#/pantry");
}

// The same for the pantry's search bar: its results lie on the pantry page.
function onPantrySearch(text) {
  if (text && current.screen === "pantry") {
    go(BROWSE_HASH.pantry);
  } else if (!text && current.screen === "browse" && getBrowse() === "pantry") {
    closeToPantry();
  }
}

// / : the search bar of the page underneath.
function searchKey() {
  if (current.screen === "browse" && getBrowse() === "pantry") {
    focusPantryAdd();
  } else {
    focusSearch();
  }
}

// A / S: open meals or sauces; pressed again, close them.
function toggleKind(kind) {
  if (current.screen === "browse" && getBrowse() === kind) {
    closeRecipeSheet();
  } else {
    go(BROWSE_HASH[kind], current.screen === "browse");
  }
}

// F: on the recipes page, open meals with the filters showing.
function filterKey() {
  if (current.screen === "browse") {
    toggleFilters();
  } else {
    openFilters();
    go("#/meals");
  }
}

// Shows the screen that matches the address.
function route() {
  trackHistory();
  const cameFrom = current.screen;
  current = parseRoute(location.hash);
  if (stillClosing(current.screen)) {
    return;
  }
  if (current.screen !== "recipe" && current.screen !== "edit") {
    under = null;
  }
  // Leave the previous screen's text box, so shortcuts work again; but a
  // search box stays in use while its results open (and the pantry's after
  // adding, to add the next thing).
  const active = document.activeElement;
  const keepSearch =
    (active === searchInput && current.screen === "browse") ||
    (active === pantrySearchInput && (current.screen === "browse" || current.screen === "pantry"));
  if (document.activeElement && document.activeElement !== document.body && !keepSearch) {
    document.activeElement.blur();
  }
  // Show first, so the editor can put the cursor in the text box.
  showView(current.screen);

  if (current.screen === "recipe") {
    if (!renderRecipe(current.id)) {
      go("#/", true); // recipe no longer exists
      return;
    }
    trackUnder(cameFrom);
    showView("recipe");
    // It's already drawn under the sheet, unless the app started here.
    if (!isSheet(cameFrom) && cameFrom !== "list") {
      renderList();
    }
    views.recipe.scrollTop = 0;
    if (cameFrom !== "recipe") {
      playSheetOpening(views.recipe, !isSheet(cameFrom));
    }
  } else if (current.screen === "edit") {
    const result = openEditor(current.id, current.copyFrom);
    if (result === "locked") {
      // Someone else's recipe: show it instead of the edit form.
      showToast("Only the owner can edit this — make your own copy instead");
      go("#/r/" + encodeURIComponent(current.id), true);
      return;
    }
    if (result !== "ok") {
      go("#/", true);
      return;
    }
  } else if (current.screen === "plan") {
    renderPlan();
    if (!isSheet(cameFrom) && cameFrom !== "list") {
      renderList();
    }
    if (cameFrom !== "plan") {
      views.plan.scrollTop = 0;
    }
    // Back from a recipe, the plan is already there under it.
    if (cameFrom !== "plan" && cameFrom !== "recipe") {
      playSheetOpening(views.plan, true);
    }
  } else if (current.screen === "browse") {
    if (current.id === "pantry" && !getPantrySearch()) {
      go("#/pantry", true); // e.g. reloaded: the search text is gone
      return;
    }
    if (current.id === "pantry" && cameFrom !== "pantry" && cameFrom !== "browse" && cameFrom !== "recipe") {
      renderPantry(); // the page under the sheet
    }
    const switching = cameFrom === "browse" && getBrowse() !== current.id;
    setBrowse(current.id);
    renderList();
    if (cameFrom !== "browse" || switching) {
      if (cameFrom !== "recipe") {
        views.browse.scrollTop = 0;
      }
    }
    if (cameFrom !== "browse" && cameFrom !== "recipe") {
      playSheetOpening(views.browse, true);
    }
  } else if (current.screen === "shopping") {
    renderShopping();
  } else if (current.screen === "pantry") {
    // Back on the pantry, its search starts empty again.
    if (getPantrySearch()) {
      clearPantrySearch();
    }
    renderPantry();
  } else if (current.screen === "settings") {
    renderSettings(); // fills in the saved name and sync link
  } else {
    document.title = "Kitchen";
    // Back on the recipes page, the search starts empty again.
    if (getSearch()) {
      clearSearch();
    }
    // Under a closing sheet it's already drawn, and a redraw would stutter.
    if (!isSheet(cameFrom)) {
      renderList();
    }
  }
  setSheetOwner(onPantryPage(current.screen) ? "pantry" : null);
  renderTabs(current.screen, views[current.screen]);
  keepScreenOn("recipe", current.screen === "recipe");
  // The page under a sheet stays where you left it.
  const backUnder = current.screen === "list" && isSheet(cameFrom);
  if (!isSheet(current.screen) && !backUnder) {
    window.scrollTo(0, 0);
  }
}

// The sheet rises from below; the shade behind it fades in only when it
// opens over the recipes page (not over another sheet).
function playSheetOpening(view, shade) {
  view.classList.add("sheet-opening");
  if (shade) {
    document.body.classList.add("shade-in");
  }
  setTimeout(function () {
    view.classList.remove("sheet-opening");
    document.body.classList.remove("shade-in");
  }, 380);
}

// When recipes change (also from the other phone), refresh what's shown.
// The edit form is left alone, so nobody loses what they're typing.
state.onChange(function () {
  if (current.screen === "plan") {
    renderPlan();
    renderList();
  } else if (current.screen === "list" || current.screen === "browse") {
    renderList();
  } else if (current.screen === "recipe") {
    renderList();
    if (!renderRecipe(current.id)) {
      go("#/", true);
    }
  }
});

// The shopping list can change on the other phone too.
shoppingState.onChange(function () {
  renderCartCount();
  if (current.screen === "shopping") {
    renderShopping();
  } else if (current.screen === "pantry") {
    renderPantry(); // the baskets and the Restock count
  } else if (current.screen === "browse") {
    renderList(); // pantry rows in a search have baskets too
  }
});

// The pantry can change on the other phone too.
pantry.onChange(function () {
  renderPantryBadge();
  if (current.screen === "pantry") {
    renderPantry();
  } else if (current.screen === "browse") {
    renderList(); // the pantry part of a search
  } else if (current.screen === "shopping") {
    renderShopping();
  } else if (current.screen === "recipe") {
    decorateIngredients(); // the Low / Out labels on the ingredients
  }
});
// The plan can change on the other phone too.
// Saved plans can change on the other phone too.
savedPlans.onChange(function () {
  if (current.screen === "plan") {
    renderPlan();
  }
});
plans.onChange(function () {
  if (current.screen === "plan") {
    renderPlan();
    renderList(); // the page under the sheet shows the plan row
  } else if (current.screen === "list" || current.screen === "browse") {
    renderList();
  } else if (current.screen === "recipe") {
    renderRecipe(current.id); // the amounts follow the planned servings
    renderList(); // the page under the sheet shows the plan row
    if (under && under.screen === "plan") {
      renderPlan();
    }
  }
});
pantrySections.onChange(function () {
  if (current.screen === "pantry") {
    renderPantry();
  }
});
sync.onStatus(function (status) {
  // The ensō shows it: turning while syncing, green when up to date.
  brandMark.dataset.state = status.state;
  brand.title = status.message;
  setSettingsStatus(status.message);
});

document.getElementById("add-recipe").addEventListener("click", function () {
  go("#/new");
});

initList(onSearch);
initTimers();
initHaptics();
initAsk();
initDialogPull();
initRecipe();
// A tap on the shade closes the sheet on top.
document.getElementById("recipe-backdrop").addEventListener("click", closeRecipeSheet);
onRecipeSwipe(swipeRecipe);
initPlan();
initRecipeJump();
initName();
initEditor();
initSettings();
initShopping();
initPantry(onPantrySearch);
initPantrySections();
initParallax();
applyLightLook(); // no blur on older tablets (or as chosen in Settings)
initTabs(() => current.screen, { close: closeSheet, landsHome: sheetLandsHome });
renderCartCount();
renderPantryBadge();

initShortcuts(
  {
    addRecipe: () => go("#/new"),
    focusSearch: searchKey,
    toggleMeals: () => toggleKind("meal"),
    toggleSauces: () => toggleKind("sauce"),
    toggleFilters: filterKey,
    dismissAlarms: dismissAlarms,
    editRecipe: function () {
      if (canEditCurrent()) {
        go("#/r/" + encodeURIComponent(current.id) + "/edit");
      } else {
        showToast("Only the owner can edit this — press C to make your copy");
      }
    },
    copyRecipe: () => go("#/copy/" + encodeURIComponent(current.id)),
    jumpIngredients: () => jumpTo("Ingredients"),
    jumpMethod: () => jumpTo("Method"),
    nextRecipe: showNextRecipe,
    addAndNext: addAndContinue,
    togglePlan: togglePlan,
    openPlan: () => go("#/plan"),
    save: saveFromEditor,
    back: function () {
      if (current.screen === "edit") {
        cancelEditor();
      } else if (isSheet(current.screen)) {
        closeRecipeSheet();
      } else if (current.screen !== "list") {
        goBack("#/");
      }
    },
    openShopping: () => goToTab("shopping"),
    previousTab: () => stepTab(-1),
    nextTab: () => stepTab(1),
    focusPantryAdd: focusPantryAdd,
    openSections: openSections,
    showHelp: () => document.getElementById("shortcut-help").showModal(),
  },
  () => current.screen
);

document.getElementById("app-version").textContent = "Version " + APP_VERSION;
// Just the letter next to the title, e.g. "Kitchen b".
document.getElementById("brand-version").textContent = APP_VERSION;

// "Install app" button appears only when the browser allows installing.
const installButton = document.getElementById("install-app");
onInstallAvailable(function (available) {
  installButton.hidden = !available;
});
installButton.addEventListener("click", install);
initPwa();
initUpdateCheck();

window.addEventListener("hashchange", route);
route();
sync.startAutoSync();
// The app was closed while a recipe form had unsaved typing (mobile.md §4): offer to go back to it.
const draft = readDraft();
if (draft && parseRoute(location.hash).screen !== "edit") {
  showToast("Your unfinished \u201c" + draft.heading + "\u201d is kept.", { label: "Continue", run: () => go(draft.route) });
}
hideSplash();

// The start screen is a greeting once a day: the first opening of the day keeps it at
// least 2 seconds, so the wobble reads as a greeting rather than a flicker. Later openings
// that day fade it out as soon as the app is ready (mobile.md §7: usable within 1 s).
// "kitchen.splash.v1" holds only the date of the last greeting, on this device.
function greetedToday() {
  // Named inside the function: hideSplash() runs before a top-level const further down would exist.
  const SPLASH_KEY = "kitchen.splash.v1";
  const today = new Date().toLocaleDateString("sv"); // YYYY-MM-DD in local time
  let last = "";
  try {
    last = localStorage.getItem(SPLASH_KEY) || "";
    localStorage.setItem(SPLASH_KEY, today);
  } catch (e) {
    // no storage: greet every time
  }
  return last === today;
}

function hideSplash() {
  const splash = document.getElementById("splash");
  const wait = greetedToday() ? 0 : Math.max(0, 2000 - performance.now());
  setTimeout(function () {
    splash.classList.add("splash-out");
    setTimeout(() => splash.remove(), 350);
  }, wait);
}
