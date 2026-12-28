const phoneLayout = window.matchMedia?.(
  "(pointer: coarse) and (max-width: 1100px), (pointer: coarse) and (max-height: 600px)",
);
function mobileFlight() {
  return !!phoneLayout?.matches;
}
function nativeScreen() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}
// Keep the designer and all instruments in the fullscreen document.
function fullscreenActive() {
  return Boolean(nativeScreen()) || el("app").classList.contains("window-fill");
}

function syncFullscreen() {
  const active = fullscreenActive();
  el("app").classList.toggle("fullscreen", active);
  el("fullscreen").textContent = active
    ? mobileFlight()
      ? "Exit"
      : "Exit fullscreen"
    : "Fullscreen";
  el("fullscreen").setAttribute("aria-pressed", String(active));
}

async function toggleFullscreen() {
  const root = document.documentElement;
  if (nativeScreen()) {
    await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    return;
  }
  const classes = el("app").classList;
  if (classes.contains("window-fill")) {
    classes.remove("window-fill");
  } else {
    // Embedded pages and some mobile browsers only allow viewport sizing.
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (request && document.fullscreenEnabled !== false) {
      try {
        await request.call(root);
        if (mobileFlight() && nativeScreen()) {
          try {
            await window.screen.orientation.lock("landscape");
          } catch {
            /* Rotation can stay user-controlled. */
          }
        }
        return;
      } catch {
        // Use the same compact layout when the browser denies fullscreen.
      }
    }
    classes.add("window-fill");
  }
  syncFullscreen();
}

function initFullscreen() {
  el("fullscreen").addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenerror", () => {
    if (!nativeScreen()) {
      el("app").classList.add("window-fill");
      syncFullscreen();
    }
  });
}
