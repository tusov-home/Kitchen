// The settings page (the last page, after Pantry): your name, sync link,
// backup export/import, privacy.
import * as state from "../state.js";
import * as storage from "../storage.js";
import * as sync from "../sync.js";
import { showToast } from "./toast.js";
import { getMyName, setMyName } from "./name.js";
import { getSwipeOrder, setSwipeOrder } from "./recipeQueue.js";
import { getLookChoice, isLightLook, setLookChoice } from "./lightLook.js";

const urlInput = document.getElementById("sync-url");
const saveButton = document.getElementById("sync-save");
const syncNowButton = document.getElementById("sync-now");
const statusText = document.getElementById("settings-sync-status");
const exportButton = document.getElementById("export-file");
const importInput = document.getElementById("import-file");
const nameInput = document.getElementById("my-name");
const lookSelect = document.getElementById("look-choice");
const swipeOrderSelect = document.getElementById("swipe-order");
const lookStatus = document.getElementById("look-status");

function renderLook() {
  lookSelect.value = getLookChoice();
  lookStatus.textContent = lookSelect.value === "auto"
    ? "This device gets the " + (isLightLook() ? "light look." : "frosted glass.")
    : "";
}

// Fills in the page each time it's shown.
export function renderSettings() {
  document.title = "Settings · Kitchen";
  urlInput.value = storage.loadSettings().syncUrl;
  nameInput.value = getMyName();
  swipeOrderSelect.value = getSwipeOrder();
  renderLook();
  renderErrorLog();
}

// Settings → Privacy: the local error log kept by js/errors.js (this device only).
function renderErrorLog() {
  const list = window.hbErrors ? window.hbErrors.list() : [];
  const last = list[list.length - 1];
  document.getElementById("error-log-status").textContent = list.length
    ? "Error log: " + list.length + (list.length > 1 ? " errors" : " error") + ", last " + new Date(last.at).toLocaleString("en-GB") + ": " + last.message
    : "Error log: empty.";
  document.getElementById("error-log-copy").hidden = !list.length;
  document.getElementById("error-log-clear").hidden = !list.length;
}

export function setSettingsStatus(message) {
  statusText.textContent = message;
}

export function initSettings() {
  document.getElementById("error-log-copy").addEventListener("click", function () {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.hbErrors.copyText()).catch(function () {});
    }
    showToast("Error log copied");
  });
  document.getElementById("error-log-clear").addEventListener("click", function () {
    window.hbErrors.clear();
    renderErrorLog();
    showToast("Error log cleared");
  });

  lookSelect.addEventListener("change", function () {
    setLookChoice(lookSelect.value);
    renderLook();
  });

  swipeOrderSelect.addEventListener("change", function () {
    setSwipeOrder(swipeOrderSelect.value);
  });

  // Saved as soon as you leave the box; refresh shows the new name.
  nameInput.addEventListener("change", function () {
    setMyName(nameInput.value);
    window.dispatchEvent(new Event("hashchange"));
  });

  saveButton.addEventListener("click", function () {
    const url = urlInput.value.trim();
    if (url && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) {
      setSettingsStatus("That doesn't look like an Apps Script web app link (it should end with /exec).");
      return;
    }
    storage.saveSettings(Object.assign(storage.loadSettings(), { syncUrl: url }));
    sync.syncNow();
  });

  syncNowButton.addEventListener("click", sync.syncNow);

  exportButton.addEventListener("click", function () {
    storage.exportToFile(state.getRecipes());
  });

  importInput.addEventListener("change", async function () {
    const file = importInput.files[0];
    if (!file) {
      return;
    }
    try {
      const recipes = await storage.importFromFile(file);
      state.mergeIn(recipes);
      showToast("Imported " + recipes.length + " recipes");
    } catch (error) {
      showToast("Could not import: " + error.message);
    }
    importInput.value = "";
  });
}
