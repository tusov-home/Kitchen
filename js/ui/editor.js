// The form for adding or editing a recipe.
import * as state from "../state.js";
import { ask } from "./ask.js";
import { titleFromText, parseTags, canEdit, copyForEditing, kindOf } from "../lib/recipes.js";
import { detectServings } from "../lib/scale.js";
import { showToast } from "./toast.js";
import { go, goBack } from "./router.js";
import { getMyName, withMyName } from "./name.js";
import { getOpenKind } from "./list.js";

const form = document.getElementById("edit-form");
const heading = document.getElementById("edit-heading");
const basedOn = document.getElementById("edit-based-on");
const textInput = document.getElementById("edit-text");
const titleInput = document.getElementById("edit-title");
const servingsInput = document.getElementById("edit-servings");
const kindButtons = document.querySelectorAll("#edit-kind .segment");
const tagsInput = document.getElementById("edit-tags");
const notesInput = document.getElementById("edit-notes");
const deleteButton = document.getElementById("delete-recipe");
const cancelButton = document.getElementById("cancel-edit");

let editingId = null;
// Id of the recipe being copied, when making your own copy.
let copyOf = "";
// True until the user types in the title / servings box themselves.
let titleIsAutomatic = true;
let servingsIsAutomatic = true;
let chosenKind = "meal";

// ---------- draft (mobile.md §4: interruptions) ----------
// Android may close the app in the background (a phone call, the camera). What was typed
// here is kept on this device ("kitchen.draft.v1", one form, 7 days) and filled in again when
// the same form opens: the address (#/new, #/r/…/edit) brings you straight back to it.
// Save, Cancel and Delete throw it away; leaving with Back keeps it.
const DRAFT_KEY = "kitchen.draft.v1";
const DRAFT_DAYS = 7;
const draftNote = document.getElementById("edit-draft-note");
let startValues = null; // what the form opened with, for "Start empty"

function draftId() {
  return editingId ? "edit:" + editingId : copyOf ? "copy:" + copyOf : "new";
}

export function readDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
    return d && Date.now() - Date.parse(d.at) < DRAFT_DAYS * 86400000 ? d : null;
  } catch (e) {
    return null;
  }
}

export function discardDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch (e) {
    // nothing kept
  }
}

function formValues() {
  return { text: textInput.value, title: titleInput.value, servings: servingsInput.value, tags: tagsInput.value, notes: notesInput.value, kind: chosenKind };
}

function fillForm(v) {
  textInput.value = v.text;
  titleInput.value = v.title;
  servingsInput.value = v.servings;
  tagsInput.value = v.tags;
  notesInput.value = v.notes;
  chooseKind(v.kind);
}

function keepDraft() {
  const v = formValues();
  if (startValues && JSON.stringify(v) === JSON.stringify(startValues)) {
    return; // nothing changed yet
  }
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: draftId(), route: location.hash, heading: heading.textContent, at: new Date().toISOString(), values: v }));
  } catch (e) {
    // storage full: no draft
  }
}

function chooseKind(kind) {
  chosenKind = kind;
  for (const button of kindButtons) {
    const on = button.dataset.kind === kind;
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }
}

// id = null for a new recipe; copyFrom = id of a recipe to start a copy from.
// Returns "ok", "missing" (no such recipe) or "locked" (someone else's).
export function openEditor(id, copyFrom) {
  const recipe = id ? state.getRecipe(id) : null;
  const source = copyFrom ? state.getRecipe(copyFrom) : null;
  if ((id && !recipe) || (copyFrom && !source)) {
    return "missing";
  }
  if (recipe && !canEdit(recipe, getMyName())) {
    return "locked";
  }
  editingId = id;
  copyOf = source ? source.id : "";
  heading.textContent = recipe ? "Edit recipe" : source ? "Make your copy" : "Add recipe";
  document.title = heading.textContent + " · Kitchen";
  basedOn.hidden = !source;
  if (source) {
    basedOn.textContent =
      "Based on \"" + source.title + "\"" + (source.owner ? " by " + source.owner : "") +
      ". Change anything you like: it's saved as your own recipe, and the original stays as it is.";
  }
  const start = recipe || (source ? copyForEditing(source) : null);
  textInput.value = start ? start.text : "";
  titleInput.value = start ? start.title : "";
  // A new recipe starts as the type of the row you came from.
  chooseKind(start ? kindOf(start) : getOpenKind() || "meal");
  servingsInput.value = start && start.servings ? start.servings : "";
  servingsIsAutomatic = !servingsInput.value;
  tagsInput.value = start ? start.tags.join(", ") : "";
  notesInput.value = start ? start.notes : "";
  deleteButton.hidden = !recipe;
  titleIsAutomatic = !start;
  startValues = formValues();
  const draft = readDraft();
  draftNote.hidden = !(draft && draft.id === draftId());
  if (!draftNote.hidden) {
    fillForm(draft.values);
    titleIsAutomatic = false;
    servingsIsAutomatic = false;
  }
  // The heading takes the focus, not the text box: the phone keyboard stays
  // closed until you tap, and on a laptop Tab goes to the text box.
  heading.focus();
  return "ok";
}

export function saveFromEditor() {
  if (!form.reportValidity()) {
    return;
  }
  // The recipe is marked with your name, so ask for it first if needed.
  withMyName(save);
}

function save(myName) {
  discardDraft();
  const id = state.saveRecipe({
    id: editingId,
    title: titleInput.value,
    kind: chosenKind,
    text: textInput.value,
    tags: parseTags(tagsInput.value),
    notes: notesInput.value,
    servings: Number(servingsInput.value) || null,
    owner: myName,
    copyOf: copyOf,
  });
  showToast(copyOf ? "Saved as your own copy" : "Recipe saved");
  if (editingId) {
    // Edited from the recipe screen: just step back to it.
    goBack("#/r/" + encodeURIComponent(id));
  } else {
    // New recipe: replace the form in the history, so Back goes to the list.
    go("#/r/" + encodeURIComponent(id), true);
  }
}

export function cancelEditor() {
  discardDraft();
  goBack(editingId ? "#/r/" + encodeURIComponent(editingId) : "#/");
}

// N then Ctrl+V on the laptop: pasting with no text box active still lands
// in the recipe text.
function pasteIntoRecipe(event) {
  if (event.target.closest("input, textarea")) {
    return;
  }
  event.preventDefault();
  textInput.focus();
  textInput.setRangeText(event.clipboardData.getData("text"), textInput.selectionStart, textInput.selectionEnd, "end");
  textInput.dispatchEvent(new Event("input", { bubbles: true }));
}

export function initEditor() {
  form.addEventListener("paste", pasteIntoRecipe);
  for (const button of kindButtons) {
    button.addEventListener("click", () => chooseKind(button.dataset.kind));
  }
  // Fill in the title from the first line, unless the user wrote their own.
  textInput.addEventListener("input", function () {
    if (titleIsAutomatic) {
      titleInput.value = titleFromText(textInput.value);
    }
    if (servingsIsAutomatic) {
      servingsInput.value = detectServings(textInput.value) || "";
    }
  });
  titleInput.addEventListener("input", function () {
    titleIsAutomatic = titleInput.value === "";
  });
  servingsInput.addEventListener("input", function () {
    servingsIsAutomatic = servingsInput.value === "";
  });

  form.addEventListener("input", keepDraft);
  form.addEventListener("click", function (event) {
    if (event.target.closest("#edit-kind")) {
      keepDraft();
    }
  });
  document.getElementById("edit-draft-discard").addEventListener("click", function () {
    discardDraft();
    fillForm(startValues);
    draftNote.hidden = true;
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    saveFromEditor();
  });
  cancelButton.addEventListener("click", cancelEditor);

  deleteButton.addEventListener("click", function () {
    if (!editingId) {
      return;
    }
    const id = editingId;
    ask("Delete \"" + titleInput.value + "\"? This also removes it from the other phone.", "Delete", true).then(function (yes) {
      if (yes) {
        discardDraft();
        state.deleteRecipe(id);
        showToast("Recipe deleted");
        go("#/", true);
      }
    });
  });
}
