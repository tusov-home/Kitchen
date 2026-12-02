// "Are you sure?" in the app's own style, instead of the browser's box
// (which shows the site address as its title). Resolves to true or false.
// askWithOption adds one tick box, e.g. "Save this week for later".
const dialog = document.getElementById("ask-dialog");
const text = document.getElementById("ask-text");
const okButton = document.getElementById("ask-ok");
const option = document.getElementById("ask-option");
const optionBox = document.getElementById("ask-option-box");
const optionText = document.getElementById("ask-option-text");

let answer = null;

function open(question, yes, danger, optionLabel) {
  // A question still open is answered "no" first.
  if (answer) {
    answer(false);
  }
  text.textContent = question;
  okButton.textContent = yes || "OK";
  okButton.classList.toggle("danger", Boolean(danger));
  okButton.classList.toggle("primary", !danger);
  okButton.classList.toggle("button", Boolean(danger));
  option.hidden = !optionLabel;
  optionText.textContent = optionLabel || "";
  optionBox.checked = false;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise(function (resolve) {
    answer = resolve;
  });
}

// yes: the button's words, e.g. "Delete". danger: shown as a warning.
export function ask(question, yes, danger) {
  return open(question, yes, danger, null);
}

// Resolves to { yes, option }: the answer, and whether the box was ticked.
export function askWithOption(question, yes, optionLabel) {
  return open(question, yes, false, optionLabel).then((ok) => ({ yes: ok, option: ok && optionBox.checked }));
}

export function initAsk() {
  dialog.addEventListener("close", function () {
    // The close event arrives a moment late. If a new question is already
    // showing, this close belongs to the old one, which ask() has answered.
    if (dialog.open) {
      return;
    }
    const done = answer;
    answer = null;
    if (done) {
      done(dialog.returnValue === "ok");
    }
  });
}
