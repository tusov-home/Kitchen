// "New version · Reload" (mobile.md §7). An open app checks now and then whether a newer
// version has been published, and offers to reload. It never reloads by itself, so nobody
// loses what they are typing. Reading js/version.js itself keeps one place for the number.
import { APP_VERSION } from "./version.js";
import { isNewerVersion } from "./lib/versions.js";

const banner = document.getElementById("update-banner");
const CHECK_EVERY = 30 * 60 * 1000;

export async function checkForUpdate() {
  try {
    const response = await fetch("js/version.js?t=" + Date.now(), { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const match = (await response.text()).match(/APP_VERSION\s*=\s*"([^"]+)"/);
    if (match && isNewerVersion(match[1], APP_VERSION)) {
      banner.hidden = false;
    }
  } catch (e) {
    // offline: try again later
  }
}

export function initUpdateCheck() {
  document.getElementById("update-reload").addEventListener("click", function () {
    location.reload(); // the service worker fetches with no-cache, so this brings the new files
  });
  document.getElementById("update-hide").addEventListener("click", function () {
    banner.hidden = true;
  });
  // When the app comes back to the front (phones keep it open for days), and every 30 minutes.
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      checkForUpdate();
    }
  });
  // Only while the app is on screen: nothing is fetched while the tablet is locked.
  setInterval(function () {
    if (document.visibilityState === "visible") {
      checkForUpdate();
    }
  }, CHECK_EVERY);
  setTimeout(checkForUpdate, 3000);
}
