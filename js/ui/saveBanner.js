// Two messages about this device's storage (mobile.md §4); js/storage.js knows both.
// "Not saved": a change did not fit. It stays until the next change that fits, or Try again, saves it.
// "Could not be read": saved data was damaged and put aside. It stays until the copy is deleted.
import * as state from "../state.js";
import * as storage from "../storage.js";
import { ask } from "./ask.js";
import { showToast } from "./toast.js";

const unsaved = document.getElementById("save-banner");
const unreadable = document.getElementById("unreadable-banner");

function show() {
  unsaved.hidden = !storage.hasUnsaved();
  // One message at a time: what can still be lost comes first.
  unreadable.hidden = !unsaved.hidden || Object.keys(storage.unreadableTexts()).length === 0;
}

export function initSaveBanner() {
  storage.watchUnsaved(show);
  show();

  document.getElementById("save-export").addEventListener("click", function () {
    storage.exportToFile(state.getRecipes());
  });
  document.getElementById("save-again").addEventListener("click", function () {
    showToast(storage.saveAgain() ? "Saved" : "Still no room: not saved");
  });

  document.getElementById("unreadable-download").addEventListener("click", function () {
    storage.downloadJson(
      { app: "kitchen", what: "saved data that could not be read", texts: storage.unreadableTexts() },
      "kitchen-unreadable",
    );
  });
  document.getElementById("unreadable-delete").addEventListener("click", function () {
    ask("Delete the copy of the data that could not be read? This cannot be undone.", "Delete the copy", true).then(function (yes) {
      if (yes) {
        storage.deleteUnreadable();
        show();
      }
    });
  });
}
