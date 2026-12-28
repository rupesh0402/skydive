// A thumbstick feeds the same eight directions as the arrow keys.
function initStick() {
  const pad = el("stick"),
    knob = el("knob");
  let pointer = null;
  function move(e) {
    if (e.pointerId !== pointer || game.mode !== "playing") return;
    const r = pad.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const distance = Math.hypot(x, y);
    const scale = Math.min(1, (r.width * 0.29) / Math.max(distance, 1));
    knob.style.transform = "translate(" + x * scale + "px," + y * scale + "px)";
    input.keyboard = true;
    input.active = false;
    input.arrows.clear();
    if (distance < r.width * 0.1) return;
    if (Math.abs(x) > distance * 0.38) input.arrows.add(x < 0 ? "ArrowLeft" : "ArrowRight");
    if (Math.abs(y) > distance * 0.38) input.arrows.add(y < 0 ? "ArrowUp" : "ArrowDown");
  }
  function release() {
    if (pointer === null) return;
    pointer = null;
    input.arrows.clear();
    knob.style.transform = "";
  }
  pad.addEventListener("pointerdown", (e) => {
    if (game.mode !== "playing" || pointer !== null) return;
    e.preventDefault();
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    move(e);
  });
  pad.addEventListener("pointermove", move);
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    pad.addEventListener(name, (e) => {
      if (e.pointerId === pointer) release();
    });
  addEventListener("blur", release);
}

// Portrait screens have room for a tactical view without cropping the playfield.
function renderRadar() {
  const radar = el("radar").getContext("2d");
  const { index } = tourPosition();
  const air = game.enemies.filter((e) => !e.dead && e.x < W);
  if (game.boss) air.push(game.boss);
  el("route-stop").textContent = stops[index][0] + " · " + stops[index][1];
  el("radar-count").textContent = air.length + " airborne";
  radar.clearRect(0, 0, 300, 48);
  for (let x = 0; x < 301; x += 30) rect(radar, x, 0, 1, 48, "#64bfd332");
  for (let y = 0; y < 49; y += 12) rect(radar, 0, y, 300, 1, "#64bfd332");
  for (const c of game.carriers) rect(radar, c.x / 3, 43, c.w / 3, 4, "#65f6cd");
  for (const e of air) circle(radar, e.x / 3, e.y * 0.1, e === game.boss ? 5 : 3, "#ff7967");
  circle(radar, game.player.x / 3, game.player.y * 0.1, 4, "#ffe395");
}
