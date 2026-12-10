// Switches the light look on or off for this device (class on <html>;
// css/style.css does the rest). The decision itself is in lib/lightLook.js.
import * as storage from "../storage.js";
import { wantsLightLook } from "../lib/lightLook.js";

export function getLookChoice() {
  return storage.loadSettings().look || "auto";
}

export function applyLightLook() {
  const on = wantsLightLook({
    choice: getLookChoice(),
    memoryGb: navigator.deviceMemory,
    cores: navigator.hardwareConcurrency,
  });
  document.documentElement.classList.toggle("light-look", on);
  // Lets the moving background settle in its resting place.
  window.dispatchEvent(new Event("resize"));
  return on;
}

export function setLookChoice(choice) {
  storage.saveSettings(Object.assign(storage.loadSettings(), { look: choice }));
  return applyLightLook();
}

export function isLightLook() {
  return document.documentElement.classList.contains("light-look");
}
