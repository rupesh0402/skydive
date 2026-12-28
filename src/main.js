initStation();
initBoard();
initHangar();
initFullscreen();
initDesigner();
initControls();
initStick();
reset({ mode: "ready", seed: 2026 });
// A genuine battlefield preview rather than a blank launch screen.
game.buildings.push(
  makeBuilding("castle", 65),
  makeBuilding("tower", 320),
  makeBuilding("hangar", 695),
);
game.carriers.push(makeCarrier(460));
draw();
renderHUD();
let last = 0,
  hudTimer = 0;
// All launch buttons dismiss the menu and refresh instruments in the same click.
function launchSortie() {
  if (mobileFlight() && !fullscreenActive()) toggleFullscreen();
  reset();
  draw();
  renderHUD();
  hudTimer = 0;
}
function frame(now) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  // Static menus keep their DOM intact between button presses.
  if (["ready", "checkpoint", "over"].includes(game.mode)) {
    requestAnimationFrame(frame);
    return;
  }
  update(dt);
  draw();
  hudTimer += dt;
  if (hudTimer >= 0.1 || game.mode !== "playing") {
    hudTimer = 0;
    renderHUD();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
