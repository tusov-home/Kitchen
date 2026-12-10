// Method steps you can tick off while cooking: tap a step (or focus it and
// press Enter or Space) and it fades, so you find your place again after
// looking away. Only on screen; nothing is saved, the next visit starts fresh.

const HINT = "Tap to mark done";

// Called after the recipe text is drawn. Steps are numbered list items;
// ingredient items (li.ing) are left alone.
export function markableSteps(root) {
  for (const step of root.querySelectorAll("ol > li:not(.ing)")) {
    step.classList.add("step");
    step.tabIndex = 0;
    step.title = HINT;
  }
}

function toggle(step) {
  const done = step.classList.toggle("step-done");
  step.title = done ? "Done · tap to undo" : HINT;
}

export function initRecipeSteps(root) {
  root.addEventListener("click", function (event) {
    // Timer buttons, links and ingredient buttons keep their own job.
    if (event.target.closest("button, a")) {
      return;
    }
    const step = event.target.closest("li.step");
    if (step && root.contains(step)) {
      toggle(step);
    }
  });
  root.addEventListener("keydown", function (event) {
    const step = event.target;
    if ((event.key === "Enter" || event.key === " ") && step.matches?.("li.step")) {
      event.preventDefault();
      toggle(step);
    }
  });
}
