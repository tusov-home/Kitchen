// Where the background scene sits, so it drifts a little as you move
// through the app, like a far-off landscape seen from a moving train.
// Pure: no DOM, numbers in, numbers out (pixels).

// How far the scene moves for one page step, as a share of the screen width.
export const PAGE_SHIFT = 0.035;
// How much of the scroll distance the scene follows (far away = slow).
export const SCROLL_FOLLOW = 0.06;
// The scene is drawn this much larger than the screen, so it never shows
// an edge while it drifts.
export const SCENE_SCALE = 1.16;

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

function clamp(value, low, high) {
  return Math.min(Math.max(value, low), high);
}

function round(value) {
  return Math.round(value * 10) / 10;
}
