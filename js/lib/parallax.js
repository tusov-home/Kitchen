// Where the background scene sits, so it drifts a little as you move
// through the app, like a far-off landscape seen from a moving train.
// Pure: no DOM, numbers in, numbers out (pixels).

// How far the scene moves for one page step, as a share of the screen width.
export const PAGE_SHIFT = 0.09;
// How much of the scroll distance the scene follows (far away = slow).
export const SCROLL_FOLLOW = 0.15;
// The scene is drawn this much larger than the screen, so it never shows
// an edge while it drifts.
export const SCENE_SCALE = 1.32;

// pageIndex: 0 … pageCount-1 (Recipes, Shopping, Pantry, Settings).
// dragPx: how far the finger is pulling the page sideways right now.
// scrollPx: how far the current page or sheet is scrolled down.
export function sceneOffset({ pageIndex, pageCount, dragPx = 0, scrollPx = 0, width, height }) {
  // Room on each side before an edge would show.
  const roomX = (width * (SCENE_SCALE - 1)) / 2;
  const roomY = (height * (SCENE_SCALE - 1)) / 2;
  const step = width * PAGE_SHIFT;
  // The middle page sits in the middle; later pages move the scene left.
  const middle = (pageCount - 1) / 2;
  // A finger pull of one screen width counts as one page step.
  const pull = (dragPx / width) * step;
  const x = clamp((middle - pageIndex) * step + pull, -roomX, roomX);
  // Starts a little low and rises as you scroll down, up to its limit.
  const y = clamp(roomY * 0.4 - Math.max(scrollPx, 0) * SCROLL_FOLLOW, -roomY, roomY);
  return { x: round(x), y: round(y) };
}

// The vines on the Meals / Sauces / search sheet: closer than the scene, so
// they follow the scroll a little more. The picture (540 × 960) is drawn
// taller than the sheet by VINE_SLACK, so it can rise without a gap below.
export const VINE_ASPECT = 540 / 960;
export const VINE_SLACK = 0.18;
export const VINE_FOLLOW = 0.12;

// width, height: the sheet's size; scrollPx: how far its list is scrolled.
// Returns the picture's drawn size and how far it has risen (y ≤ 0).
export function vineLayout({ width, height, scrollPx = 0 }) {
  const slack = height * VINE_SLACK;
  // Cover the sheet plus the slack, keeping the picture's shape.
  const drawH = Math.max(height + slack, width / VINE_ASPECT);
  const drawW = drawH * VINE_ASPECT;
  // 0 - … rather than -…, so the top is 0, not -0.
  const y = 0 - clamp(Math.max(scrollPx, 0) * VINE_FOLLOW, 0, drawH - height);
  return { width: round(drawW), height: round(drawH), y: round(y) };
}

function clamp(value, low, high) {
  return Math.min(Math.max(value, low), high);
}

function round(value) {
  return Math.round(value * 10) / 10;
}
