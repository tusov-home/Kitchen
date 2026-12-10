// Decides whether this device gets the light look: no frosted-glass blur,
// no moving background. Blur is heavy work for the graphics chip of an
// older tablet (e.g. Lenovo Tab M8, 2–3 GB memory) and makes scrolling stutter.
// Pure function, no DOM: tested in tests/lib.test.mjs.

// choice: "auto" (default), "light" or "full" (from Settings).
// memoryGb: navigator.deviceMemory (Chrome only; rounded, e.g. 2 for 3 GB).
// cores: navigator.hardwareConcurrency.
export function wantsLightLook({ choice = "auto", memoryGb, cores } = {}) {
  if (choice === "light") {
    return true;
  }
  if (choice === "full") {
    return false;
  }
  const lowMemory = typeof memoryGb === "number" && memoryGb <= 2;
  const fewCores = typeof cores === "number" && cores <= 4;
  return lowMemory || fewCores;
}
