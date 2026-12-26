// Drawn planes keep their original 360×180 sketch and 72×36 flight scale.
// The automatic algorithm groups separate right-facing silhouette tips; manual
// placement overrides it with no artificial muzzle limit.
let hasSketch = false,
  firingPoints = [],
  manualGuns = [],
  markMode = false;
let designCanvas, designCtx, designPanel, markLayer, firingStatus, inkColor;
let drawingDesign = false,
  designPointer = null;

let presetActive = false;
function usingSketch() {
  return hasSketch && !presetActive;
}
function getFiringPoints() {
  return usingSketch() && firingPoints.length ? firingPoints : [{ x: 29, y: 0 }];
}
function detectFiringPoints(pixels, w, h) {
  const solid = (x, y) => pixels[(y * w + x) * 4 + 3] > 32;
  let minX = w,
    maxX = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (solid(x, y)) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }
  if (maxX < 0) return [];
  const start = Math.max(0, Math.floor(maxX - (maxX - minX) * 0.18)),
    groups = [];
  for (let y = 0; y < h; y++) {
    let tip = -1;
    for (let x = start; x <= maxX; x++) if (solid(x, y)) tip = x;
    if (tip < 0) continue;
    let group = groups[groups.length - 1];
    if (!group || y - group.last > 3) groups.push({ first: y, last: y, x: tip });
    else {
      group.last = y;
      group.x = Math.max(group.x, tip);
    }
  }
  return groups.map((g) => ({ x: (g.x / w) * 72 - 36, y: ((g.first + g.last) / 2 / h) * 36 - 18 }));
}
function setFiringPoints() {
  if (manualGuns.length) {
    firingPoints = manualGuns.map((p) => ({
      x: (p.x / designCanvas.width) * 72 - 36,
      y: (p.y / designCanvas.height) * 36 - 18,
    }));
    firingStatus.textContent = "Manual firing points: " + firingPoints.length + " (no limit)";
  } else {
    const { width: w, height: h } = designCanvas;
    firingPoints = detectFiringPoints(designCtx.getImageData(0, 0, w, h).data, w, h);
    firingStatus.textContent =
      "Estimated firing points: " + firingPoints.length + " (right-facing tips)";
  }
}
function designPoint(e) {
  const r = designCanvas.getBoundingClientRect();
  return {
    x: clamp(((e.clientX - r.left) * designCanvas.width) / r.width, 0, designCanvas.width),
    y: clamp(((e.clientY - r.top) * designCanvas.height) / r.height, 0, designCanvas.height),
  };
}
function showGunMark(p) {
  const dot = document.createElement("span");
  dot.className = "gun-mark";
  dot.style.left = (p.x / designCanvas.width) * 100 + "%";
  dot.style.top = (p.y / designCanvas.height) * 100 + "%";
  markLayer.appendChild(dot);
}
function clearManualGuns() {
  manualGuns = [];
  markLayer.querySelectorAll(".gun-mark").forEach((dot) => dot.remove());
  setFiringPoints();
}
function clearDesign() {
  designCtx.clearRect(0, 0, designCanvas.width, designCanvas.height);
  hasSketch = false;
  clearManualGuns();
}
function setMarkMode(value) {
  markMode = value;
  document.getElementById("mark-guns").textContent = "Mark guns: " + (value ? "ON" : "OFF");
  document.getElementById("mark-guns").setAttribute("aria-pressed", String(value));
}
function initDesigner() {
  designCanvas = document.getElementById("designCanvas");
  designCtx = designCanvas.getContext("2d", { willReadFrequently: true });
  designPanel = document.getElementById("design-panel");
  markLayer = document.getElementById("mark-layer");
  firingStatus = document.getElementById("firing-status");
  inkColor = document.getElementById("inkColor");
  designCtx.lineWidth = 8;
  designCtx.lineCap = "round";
  designCtx.lineJoin = "round";
  designCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const p = designPoint(e);
    if (markMode) {
      if (!hasSketch) {
        firingStatus.textContent = "Draw a plane first.";
        return;
      }
      manualGuns.push(p);
      showGunMark(p);
      setFiringPoints();
      return;
    }
    drawingDesign = true;
    designPointer = e.pointerId;
    hasSketch = true;
    designCanvas.setPointerCapture(e.pointerId);
    designCtx.strokeStyle = inkColor.value;
    designCtx.beginPath();
    designCtx.moveTo(p.x, p.y);
    designCtx.lineTo(p.x + 0.01, p.y + 0.01);
    designCtx.stroke();
  });
  designCanvas.addEventListener("pointermove", (e) => {
    if (!drawingDesign || e.pointerId !== designPointer) return;
    const p = designPoint(e);
    designCtx.lineTo(p.x, p.y);
    designCtx.stroke();
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    designCanvas.addEventListener(name, (e) => {
      if (!drawingDesign || designPointer !== e.pointerId) return;
      drawingDesign = false;
      designPointer = null;
      setFiringPoints();
    });
  document.getElementById("clearDesign").addEventListener("click", clearDesign);
  document.getElementById("clear-guns").addEventListener("click", clearManualGuns);
  document.getElementById("mark-guns").addEventListener("click", () => setMarkMode(!markMode));
  document.getElementById("design-open").addEventListener("click", () => {
    if (game.mode === "playing") togglePause();
    designPanel.showModal();
  });
  document.getElementById("close-design").addEventListener("click", () => designPanel.close());
  document.getElementById("skipDesign").addEventListener("click", () => {
    clearDesign();
    setMarkMode(false);
    designPanel.close();
    selectedPlane = 0;
    presetActive = false;
    launchSortie();
  });
  document.getElementById("flyDesign").addEventListener("click", () => {
    setFiringPoints();
    setMarkMode(false);
    designPanel.close();
    selectedPlane = 0;
    presetActive = false;
    launchSortie();
  });
}
