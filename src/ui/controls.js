// Touch uses canvas coordinates. Mouse buttons operate weapons only.
function pointerTarget(e) {
  if (e.pointerType !== "touch") return;
  input.keyboard = false;
  input.arrows.clear();
  const r = canvas.getBoundingClientRect();
  input.x = clamp(((e.clientX - r.left) * W) / r.width, 30, W - 30);
  input.y = clamp(((e.clientY - r.top) * H) / r.height, 25, GROUND - 5);
  input.active = true;
}
function initControls() {
  const byId = (id) => document.getElementById(id);
  let keyFire = false,
    mouseFire = false,
    buttonFire = false;
  let keyTurbo = false,
    buttonTurbo = false;
  const sync = () => {
    input.fire = keyFire || mouseFire || buttonFire;
    input.turbo = keyTurbo || buttonTurbo;
  };
  const clear = () => {
    input.arrows.clear();
    keyFire = mouseFire = buttonFire = keyTurbo = buttonTurbo = false;
    sync();
  };
  function start() {
    clear();
    if (game.mode === "checkpoint") continueFlight();
    else if (game.mode === "over") retryFlight();
    else return launchSortie();
    draw();
    renderHUD();
  }
  byId("proceed").addEventListener("click", start);
  byId("ready-start").addEventListener("click", start);
  byId("start").addEventListener("click", start);
  byId("pause").addEventListener("click", () => {
    clear();
    togglePause();
  });
  byId("cover").addEventListener("click", squadCover);
  byId("bomb").addEventListener("click", dropBomb);
  byId("support-mode").addEventListener("click", () => {
    autoSupport = !autoSupport;
    renderHUD();
  });
  byId("strike-support").addEventListener("click", callStrike);
  byId("tank-support").addEventListener("click", callTank);
  byId("wing-support").addEventListener("click", callWingman);
  byId("unfair-toggle").addEventListener("click", () => {
    toggleUnfair();
    renderHUD();
  });
  byId("black-hole").addEventListener("click", fireHole);
  byId("freeze").addEventListener("click", freezeBoss);
  canvas.addEventListener("pointermove", (e) => {
    if (game.mode === "playing") pointerTarget(e);
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (game.mode !== "playing") return;
    e.preventDefault();
    pointerTarget(e);
    if (e.button === 2) {
      dropBomb();
      return;
    }
    if (e.button !== 0) return;
    mouseFire = true;
    sync();
    canvas.setPointerCapture(e.pointerId);
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(name, () => {
      mouseFire = false;
      sync();
    });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  function hold(id, set) {
    const b = byId(id);
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      set(true);
      sync();
    });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
      b.addEventListener(name, () => {
        set(false);
        sync();
      });
  }
  hold("fire", (v) => (buttonFire = v));
  hold("turbo", (v) => (buttonTurbo = v));
  addEventListener("keydown", (e) => {
    if (
      designPanel.open ||
      byId("station").open ||
      byId("board").open ||
      byId("hangar").open ||
      e.target?.matches?.("input, textarea, select") ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    if (e.code.startsWith("Arrow") && game.mode === "playing") {
      e.preventDefault();
      input.keyboard = true;
      input.active = false;
      input.arrows.add(e.code);
      return;
    }
    // Space always fires during flight, even after clicking a HUD control.
    // In menus standard keyboard button activation takes precedence.
    if (
      e.target?.matches?.("button") &&
      (e.code === "Enter" || (e.code === "Space" && game.mode !== "playing"))
    )
      return;
    if (e.code === "Space") {
      e.preventDefault();
      keyFire = true;
      sync();
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      keyTurbo = true;
      sync();
    }
    if (e.repeat) return;
    if (e.code === "Escape" && fullscreenActive()) {
      toggleFullscreen();
      return;
    }
    const pause = () => {
      clear();
      togglePause();
    };
    const actions = {
      KeyM: toggleFullscreen,
      KeyP: pause,
      KeyC: squadCover,
      KeyQ: dropBomb,
      KeyA: callStrike,
      KeyT: callTank,
      KeyG: callWingman,
      KeyB: fireHole,
      KeyF: freezeBoss,
      Escape: pause,
      Enter: () => {
        if (game.mode !== "playing") start();
      },
    };
    if (actions[e.code]) {
      e.preventDefault();
      actions[e.code]();
    }
  });
  addEventListener("keyup", (e) => {
    input.arrows.delete(e.code);
    if (e.code === "Space") keyFire = false;
    if (e.key === "Shift") keyTurbo = false;
    sync();
  });
  addEventListener("blur", () => {
    clear();
    if (game.mode === "playing") togglePause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clear();
      if (game.mode === "playing") togglePause();
    }
  });
  addEventListener("pointerdown", unlockAudio);
  addEventListener("keydown", unlockAudio);
}
