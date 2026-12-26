// Keep the designer and all instruments in the fullscreen document.
function fullscreenActive() {
  return Boolean(document.fullscreenElement) || el("app").classList.contains("window-fill");
}

function syncFullscreen() {
  const active = fullscreenActive();
  el("app").classList.toggle("fullscreen", active);
  el("fullscreen").textContent = active ? "Exit fullscreen" : "Fullscreen";
  el("fullscreen").setAttribute("aria-pressed", String(active));
}

async function toggleFullscreen() {
  const root = document.documentElement;
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  const classes = el("app").classList;
  if (classes.contains("window-fill")) {
    classes.remove("window-fill");
  } else {
    // Embedded pages and some mobile browsers only allow viewport sizing.
    if (root.requestFullscreen && document.fullscreenEnabled !== false) {
      try {
        await root.requestFullscreen();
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
}
