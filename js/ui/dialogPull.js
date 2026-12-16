// Pull any open dialog card down to close it, like the sheets (tabs.js).
// Letting go means the same as Esc or Cancel: nothing is confirmed.
import { CLOSE_PX, DECIDE_PX, PULL_WEIGHT } from "./tabs.js";

const CLOSE_MS = 100; // as quick as a sheet sinking away (css/style.css)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let drag = null; // { dialog, x, y, dy, axis: null | "down" | "other" }
let closeTimer = null;

// Something scrolled inside the card: the finger scrolls back up first.
function isAtTop(target, dialog) {
  for (let node = target; node && node !== dialog.parentElement; node = node.parentElement) {
    if (node.scrollTop > 0) {
      return false;
    }
  }
  return true;
}

function move(dialog, transform, transition) {
  dialog.style.transition = transition;
  dialog.style.transform = transform;
}

function springBack(dialog) {
  move(dialog, "", "transform 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.15)");
}

function close(dialog) {
  // Leaving the box first saves a name that was just changed.
  if (dialog.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  if (reduceMotion.matches) {
    dialog.close();
    return;
  }
  move(dialog, "translate3d(0, 100vh, 0)", "transform " + CLOSE_MS + "ms ease-in");
  closeTimer = setTimeout(() => dialog.close(), CLOSE_MS);
}

function onStart(event) {
  if (drag) {
    springBack(drag.dialog); // a second finger: not a pull
    drag = null;
    return;
  }
  const dialog = event.target.closest("dialog[open]");
  const typing = event.target === document.activeElement && event.target.matches("input, textarea");
  if (!dialog || event.touches.length !== 1 || typing || !isAtTop(event.target, dialog)) {
    return;
  }
  const touch = event.touches[0];
  drag = { dialog: dialog, x: touch.clientX, y: touch.clientY, dy: 0, axis: null };
}

function onMove(event) {
  if (!drag) {
    return;
  }
  const dx = event.touches[0].clientX - drag.x;
  const dy = event.touches[0].clientY - drag.y;
  if (!drag.axis) {
    if (Math.abs(dx) < DECIDE_PX && Math.abs(dy) < DECIDE_PX) {
      return;
    }
    drag.axis = dy > Math.abs(dx) ? "down" : "other";
  }
  if (drag.axis !== "down") {
    return;
  }
  // Ours now: the page behind must not scroll along.
  if (event.cancelable) {
    event.preventDefault();
  }
  drag.dy = Math.max(dy, 0);
  if (!reduceMotion.matches) {
    move(drag.dialog, "translate3d(0, " + drag.dy * PULL_WEIGHT + "px, 0)", "none");
  }
}

function onEnd(event) {
  if (!drag) {
    return;
  }
  const { dialog, dy, axis } = drag;
  drag = null;
  if (axis !== "down") {
    return;
  }
  if (event.type === "touchend" && dy > CLOSE_PX) {
    close(dialog);
  } else {
    springBack(dialog);
  }
}

export function initDialogPull() {
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("touchstart", onStart, { passive: true });
    dialog.addEventListener("touchmove", onMove, { passive: false });
    dialog.addEventListener("touchend", onEnd, { passive: true });
    dialog.addEventListener("touchcancel", onEnd, { passive: true });
    // However it closed, it opens in its place the next time.
    dialog.addEventListener("close", function () {
      clearTimeout(closeTimer);
      move(dialog, "", "");
    });
  }
}
