import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneOffset, vineLayout } from "../js/lib/parallax.js";

const phone = { pageCount: 4, width: 400, height: 800 };

test("pages to the right move the scene left, in equal steps", () => {
  // step = 400 × 0.09 = 36 px; middle of 4 pages = 1.5
  assert.equal(sceneOffset({ ...phone, pageIndex: 0 }).x, 54);
  assert.equal(sceneOffset({ ...phone, pageIndex: 1 }).x, 18);
  assert.equal(sceneOffset({ ...phone, pageIndex: 3 }).x, -54);
});

test("a finger pull of one screen width is one page step", () => {
  const pulled = sceneOffset({ ...phone, pageIndex: 0, dragPx: -400 });
  assert.equal(pulled.x, sceneOffset({ ...phone, pageIndex: 1 }).x);
});

test("scrolling down lifts the scene slowly", () => {
  // room = 800 × 0.16 = 128 px; starts at 128 × 0.4 = 51.2
  assert.equal(sceneOffset({ ...phone, pageIndex: 0 }).y, 51.2);
  assert.equal(sceneOffset({ ...phone, pageIndex: 0, scrollPx: 100 }).y, 36.2);
});

test("never moves so far that an edge would show", () => {
  const far = sceneOffset({ ...phone, pageIndex: 0, dragPx: 99999, scrollPx: 99999 });
  assert.equal(far.x, 64); // room = 400 × 0.16
  assert.equal(far.y, -128);
});

test("vines: drawn taller than the sheet, rising slowly with the list", () => {
  // sheet 380 × 700: slack 126 → drawn 826 tall, 464.6 wide (540:960)
  const top = vineLayout({ width: 380, height: 700 });
  assert.equal(top.height, 826);
  assert.equal(top.width, 464.6);
  assert.equal(top.y, 0);
  assert.equal(vineLayout({ width: 380, height: 700, scrollPx: 500 }).y, -60);
  // never rises so far that a gap shows below
  assert.equal(vineLayout({ width: 380, height: 700, scrollPx: 99999 }).y, -126);
});

test("vines on a wide sheet still cover its width", () => {
  const wide = vineLayout({ width: 640, height: 600 });
  assert.ok(wide.width >= 640);
  assert.ok(wide.height >= 600 * 1.18);
});
