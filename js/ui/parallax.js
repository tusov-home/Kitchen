// Moves the background scene (#scene) a little with page swipes and
// scrolling, so it feels far away and travels with you. All the maths is in
// lib/parallax.js; this file only listens and moves the picture.
import { sceneOffset, vineLayout, SCENE_SCALE } from "../lib/parallax.js";

const scene = document.getElementById("scene");
const browse = document.getElementById("view-browse");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Still picture with reduced motion, or with the light look (older tablets).
function stayStill() {
  return reduceMotion.matches || document.documentElement.classList.contains("light-look");
}

let pageIndex = 0;
let pageCount = 4;
let dragPx = 0;
let scrollPx = 0;
let queued = false;
let vineQueued = false;

// Moves at most once per screen refresh, and only the picture's layer
// (transform), so the phone does not redraw the page.
function queue() {
  if (queued || !scene) {
    return;
  }
  queued = true;
  requestAnimationFrame(function () {
    queued = false;
    place();
  });
}

function place() {
  if (stayStill()) {
    scene.style.transform = "";
    return;
  }
  const { x, y } = sceneOffset({
    pageIndex,
    pageCount,
    dragPx,
    scrollPx,
    width: window.innerWidth,
    height: window.innerHeight,
  });
  scene.style.transform = "translate3d(" + x + "px, " + y + "px, 0) scale(" + SCENE_SCALE + ")";
}

// The vines are the browse sheet's own background: they rise slowly as
// its list scrolls (the sheet itself stays put, its content moves fast).
function queueVine() {
  if (vineQueued || !browse) {
    return;
  }
  vineQueued = true;
  requestAnimationFrame(function () {
    vineQueued = false;
    placeVine();
  });
}

function placeVine() {
  if (browse.hidden) {
    return;
  }
  if (stayStill()) {
    browse.style.backgroundSize = "";
    browse.style.backgroundPosition = "";
    return;
  }
  const v = vineLayout({ width: browse.clientWidth, height: browse.clientHeight, scrollPx: browse.scrollTop });
  // Two layers: the veil (always the whole sheet) and the vine picture.
  browse.style.backgroundSize = "100% 100%, " + v.width + "px " + v.height + "px";
  browse.style.backgroundPosition = "center top, center " + v.y + "px";
}

// Called on every screen change: index of the tab the screen belongs to,
// and the sheet that scrolls by itself (null on a page: the window scrolls).
export function setScenePage(index, count, scroller) {
  pageIndex = Math.max(index, 0);
  pageCount = count;
  dragPx = 0;
  scene?.classList.remove("following");
  readScroll(scroller);
  queue();
  if (scroller === browse) {
    queueVine();
  }
}

// While a finger pulls the page sideways: follows it directly, no easing.
export function setSceneDrag(px) {
  dragPx = px;
  scene?.classList.add("following");
  queue();
}

// Let go without changing page: glides back.
export function releaseSceneDrag() {
  dragPx = 0;
  scene?.classList.remove("following");
  queue();
}

// Sheets scroll by themselves; pages scroll the window.
function readScroll(element) {
  scrollPx = element && element !== document && element.scrollTop !== undefined ? element.scrollTop : window.scrollY;
}

export function initParallax() {
  if (!scene) {
    return;
  }
  // One listener for every scroller: the window and each sheet.
  document.addEventListener("scroll", function (event) {
    readScroll(event.target);
    queue();
    if (event.target === browse) {
      queueVine();
    }
  }, { capture: true, passive: true });
  window.addEventListener("resize", function () {
    queue();
    queueVine();
  });
  reduceMotion.addEventListener("change", function () {
    queue();
    queueVine();
  });
  place();
}
