import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneOffset } from "../js/lib/parallax.js";

const phone = { pageCount: 4, width: 400, height: 800 };

test("pages to the right move the scene left, in equal steps", () => {
  // step = 400 × 0.035 = 14 px; middle of 4 pages = 1.5
  assert.equal(sceneOffset({ ...phone, pageIndex: 0 }).x, 21);
  assert.equal(sceneOffset({ ...phone, pageIndex: 1 }).x, 7);
  assert.equal(sceneOffset({ ...phone, pageIndex: 3 }).x, -21);
});

test("a finger pull of one screen width is one page step", () => {
  const pulled = sceneOffset({ ...phone, pageIndex: 0, dragPx: -400 });
  assert.equal(pulled.x, sceneOffset({ ...phone, pageIndex: 1 }).x);
});

test("scrolling down lifts the scene slowly", () => {
  // room = 800 × 0.08 = 64 px; starts at 64 × 0.4 = 25.6
  assert.equal(sceneOffset({ ...phone, pageIndex: 0 }).y, 25.6);
  assert.equal(sceneOffset({ ...phone, pageIndex: 0, scrollPx: 100 }).y, 19.6);
});

test("never moves so far that an edge would show", () => {
  const far = sceneOffset({ ...phone, pageIndex: 0, dragPx: 99999, scrollPx: 99999 });
  assert.equal(far.x, 32); // room = 400 × 0.08
  assert.equal(far.y, -64);
});
