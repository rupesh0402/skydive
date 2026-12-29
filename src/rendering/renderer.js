// Canvas presentation only: no simulation mutations or random choices per frame.
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
// Retain world coordinates while improving edge detail on dense screens.
const resolution = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
if (resolution > 1) {
  canvas.width = Math.round(W * resolution);
  canvas.height = Math.round(H * resolution);
  ctx.scale(canvas.width / W, canvas.height / H);
}
const PICKUP_ART = {
  shield: ["#8cdeeb", "S"],
  weapon: ["#f1bd67", "W"],
  fuel: ["#d4dc9b", "F"],
  repair: ["#a8e4b3", "+"],
};
function label(text, x, y, size = 12, color = "#eef4e9", align = "left", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = (Number(weight) >= 600 ? "bold" : "normal") + " " + size + "px Arial, sans-serif";
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}
function roundRect(x, y, w, h, r, color, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
function background() {
  const kind = game.weather.kind;
  const storm = kind === "storm";
  const dusk = (1 - Math.cos(game.clock * 0.064)) / 2;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, storm ? "#25394b" : kind === "fog" ? "#738f95" : "#0755ae");
  sky.addColorStop(0.63, storm ? "#617984" : "#58caff");
  sky.addColorStop(1, storm ? "#879b91" : "#ffdeaa");
  rect(ctx, 0, 0, W, H, sky);
  if (!storm && !mission().night) {
    const sunset = ctx.createLinearGradient(0, 0, 0, GROUND);
    sunset.addColorStop(0, "#35285d");
    sunset.addColorStop(0.54, "#d95873");
    sunset.addColorStop(0.88, "#ffb759");
    ctx.globalAlpha = dusk;
    rect(ctx, 0, 0, W, GROUND, sunset);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(0, dusk * 128);
    const glow = ctx.createRadialGradient(716, 100, 10, 716, 100, 125);
    glow.addColorStop(0, "#ffe4a58a");
    glow.addColorStop(1, "#ffe4a500");
    rect(ctx, 560, 0, 320, 240, glow);
    circle(ctx, 716, 104, 30, "#fffbdf");
    ctx.restore();
  }
  // Clouds, distant hills, nearer ridges and city silhouettes: independent scrolling speeds.
  for (let i = 0; i < 8; i++) {
    const x = ((((i * 178 - game.distance * 0.85 + 180) % (W + 250)) + W + 250) % (W + 250)) - 125;
    const y = 60 + (i % 4) * 34;
    const vapor = ctx.createLinearGradient(0, y - 40, 0, y + 18);
    vapor.addColorStop(0, storm ? "#7288a2aa" : "#fffefaef");
    vapor.addColorStop(0.62, storm ? "#44597688" : "#fff5e6a0");
    vapor.addColorStop(1, "#c7eeff00");
    ctx.fillStyle = vapor;
    ctx.beginPath();
    for (let j = -5; j <= 5; j++) {
      const h = (24 - Math.abs(j) * 3) * (1 + 0.35 * Math.cos(j * 2.6 + i * 5));
      ctx.moveTo(x + 15 * j + 29, y + 6 - h * 0.6);
      ctx.ellipse(x + 15 * j, y + 6 - h * 0.6, 29, h, 0, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  // Sum multiple frequencies in world space, so small crags track the larger ridges.
  function ridge(base, amp, speed, top, bottom) {
    const offset = game.distance * speed;
    const color = ctx.createLinearGradient(0, base - amp, 0, GROUND);
    color.addColorStop(0, top);
    color.addColorStop(1, bottom);
    ctx.beginPath();
    ctx.moveTo(-8, GROUND);
    for (let x = -(offset % 6); x < W + 7; x += 6) {
      const z = x + offset + speed * 243;
      const h =
        0.52 +
        0.27 * Math.sin(z * 0.019) +
        0.12 * Math.cos(z * 0.052) +
        0.055 * Math.sin(z * 0.154) +
        0.024 * Math.cos(z * 0.62);
      ctx.lineTo(x, base - h * amp);
    }
    ctx.lineTo(W + 7, GROUND);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ridge(360, 150, 1.05, storm ? "#39546a" : "#609aca", "#b5d3d9");
  ridge(403, 135, 1.65, storm ? "#354a54" : "#256c91", "#78c6c2");
  ridge(431, 103, 2.25, "#195364", "#329e88");
  if (dusk > 0.01 && !storm) {
    ctx.globalAlpha = dusk * 0.55;
    rect(ctx, 0, 0, W, GROUND, "#4a214c");
    ctx.globalAlpha = 1;
  }
  if (mission().night) drawNight();
  drawTour();
  const off = (game.distance * 3.2) % 78;
  for (let x = -80 - off, i = 0; x < W + 80; x += 78, i++) {
    const height = 42 + (((((i + Math.floor((game.distance * 3.2) / 78)) * 29) % 53) + 53) % 53);
    rect(ctx, x, GROUND - height, 51, height, "#235170");
    rect(ctx, x + 50, GROUND - height * 0.65, 19, height * 0.65, "#346289");
    for (let j = 0; j < height - 12; j += 12)
      for (let k = 6; k < 45; k += 11)
        rect(ctx, x + k, GROUND - height + 6 + j, 6, 5, (k + j) % 7 < 2 ? "#ffcb76" : "#5894ac");
    if (i % 4 === 1) line(ctx, x + 26, GROUND - height, x + 26, GROUND - height - 13, "#235170", 2);
  }

  const sea = ctx.createLinearGradient(0, GROUND, 0, H);
  sea.addColorStop(0, "#1ac0cb");
  sea.addColorStop(1, "#063477");
  rect(ctx, 0, GROUND, W, H - GROUND, sea);
  for (let i = 0; i < 91; i++) {
    const x = (((i * 139 - game.distance * (5 + (i % 6))) % 950) + 950) % 950;
    rect(
      ctx,
      x,
      GROUND + 2 + ((i * 19) % 38),
      7 + (i % 23),
      1.5,
      Math.abs(x - 716) < 45 ? "#fff3a2aa" : "#aef9ff88",
    );
  }
}
function drawAircraft(
  x,
  y,
  type = "fighter",
  color = "#e1ba75",
  reverse = false,
  scale = 1,
  bank = 0,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);
  ctx.scale(reverse ? -scale : scale, scale);
  const dark = "#263d42",
    light = "#cddcd3",
    accent = reverse ? "#ffd1a0" : "#bfe5dc";
  if (type === "scout") {
    poly(
      ctx,
      [
        [-27, -4],
        [-18, -7],
        [-24, -16],
        [-17, -15],
        [-8, -7],
        [24, -4],
        [31, 0],
        [24, 5],
        [-16, 6],
        [-24, 12],
        [-28, 9],
      ],
      color,
      dark,
    );
    poly(
      ctx,
      [
        [-4, -4],
        [-18, -18],
        [-10, -19],
        [9, -4],
        [9, 5],
        [-10, 19],
        [-18, 18],
        [-4, 5],
      ],
      color,
      dark,
    );
    rect(ctx, 7, -4, 10, 4, accent);
    line(ctx, -27, -7, -27, 8, light, 1.5);
  } else if (type === "bomber" || type === "gunship") {
    poly(
      ctx,
      [
        [-36, -7],
        [-30, -13],
        [-17, -9],
        [21, -9],
        [39, -2],
        [40, 4],
        [23, 9],
        [-27, 8],
        [-36, 4],
      ],
      color,
      dark,
    );
    poly(
      ctx,
      [
        [-8, -7],
        [-23, -25],
        [-8, -25],
        [14, -7],
        [14, 7],
        [-8, 25],
        [-23, 25],
        [-8, 7],
      ],
      color,
      dark,
    );
    for (const y of [-15, 15]) {
      roundRect(-10, y - 4, 27, 8, 3, dark);
      rect(ctx, 10, y - 3, 5, 6, accent);
    }
    rect(ctx, 21, -5, 10, 6, light);
    rect(ctx, -15, -3, 11, 6, "#44575a");
    if (type === "gunship") {
      rect(ctx, 18, 10, 15, 4, dark);
      circle(ctx, 29, 12, 3, accent);
    } else {
      rect(ctx, -7, 7, 11, 6, "#6b493a");
    }
  } else if (type === "interceptor") {
    poly(
      ctx,
      [
        [-31, -5],
        [-14, -3],
        [-27, -21],
        [-12, -18],
        [12, -5],
        [34, 0],
        [12, 5],
        [-12, 18],
        [-27, 21],
        [-14, 3],
        [-31, 5],
      ],
      color,
      dark,
    );
    poly(
      ctx,
      [
        [-8, -4],
        [11, -4],
        [30, 0],
        [10, 4],
        [-5, 4],
      ],
      light,
    );
    rect(ctx, -27, -5, 5, 10, "#695769");
    rect(ctx, 7, -4, 9, 4, dark);
  } else {
    poly(
      ctx,
      [
        [-29, -5],
        [-18, -7],
        [-24, -20],
        [-16, -20],
        [-8, -9],
        [4, -7],
        [16, -5],
        [32, 0],
        [17, 6],
        [5, 7],
        [1, 19],
        [-8, 21],
        [-12, 8],
        [-29, 5],
      ],
      color,
      dark,
    );
    poly(
      ctx,
      [
        [-11, -3],
        [1, -8],
        [14, -4],
        [21, 0],
        [7, 4],
        [-12, 4],
      ],
      "#b5c7be",
    );
    poly(
      ctx,
      [
        [0, -7],
        [8, -7],
        [15, -3],
        [6, -1],
      ],
      "#3a6778",
    );
    line(ctx, -25, 0, -13, 0, accent, 2);
    poly(
      ctx,
      [
        [-17, 3],
        [-8, 5],
        [-17, 15],
        [-22, 12],
      ],
      color,
      dark,
    );
  }
  // Nose and tail navigation lights.
  circle(ctx, -24, 0, 2, accent);
  if (!reverse) circle(ctx, 28, 0, 1.8, "#eff4d0");
  ctx.restore();
}
function drawEnemy(e) {
  if (e.x < -60 || e.x > W + 70) return;
  if (e.delivery !== undefined) drawRepairCrew(e);
  if (e.ace) {
    drawAircraft(e.x, e.y, "fighter", e.color, true, 1.36);
    label("★ RAPTOR", e.x, e.y - 35, 12, "#fff3c5", "center");
  } else if (["drone", "rotor", "delta"].includes(e.type)) drawSpecialEnemy(e);
  else drawAircraft(e.x, e.y, e.type, e.color, true);
  if (e.max > 1) {
    rect(ctx, e.x - 15, e.y - e.ry - 9, 30, 3, "#26343b");
    rect(ctx, e.x - 15, e.y - e.ry - 9, 30 * clamp(e.hp / e.max, 0, 1), 3, "#e7ae7d");
  }
}
function drawBoss(b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(-1, 1);
  const color = b.flash > 0 && Math.floor(b.flash * 15) % 2 ? "#f0a46d" : b.color;
  const shadow = "#263b45",
    light = "#c5d4cf";
  if (b.type === "ship" || b.type === "rotor") drawFlagship(b, color);
  else if (b.type === "citadel") {
    poly(
      ctx,
      [
        [-62, -11],
        [-42, -24],
        [-27, -21],
        [40, -16],
        [62, -5],
        [67, 5],
        [45, 16],
        [-43, 20],
        [-62, 10],
      ],
      color,
      shadow,
    );
    poly(
      ctx,
      [
        [-24, -12],
        [-47, -37],
        [-15, -36],
        [14, -15],
        [14, 15],
        [-15, 36],
        [-47, 37],
        [-24, 12],
      ],
      color,
      shadow,
    );
    for (const y of [-25, 25]) {
      roundRect(-13, y - 8, 44, 16, 4, shadow);
      rect(ctx, 17, y - 5, 18, 10, "#e4aa78");
      rect(ctx, -11, y - 4, 16, 8, "#778f91");
    }
    rect(ctx, 35, -8, 16, 8, light);
  } else if (b.type === "talon") {
    poly(
      ctx,
      [
        [-57, -10],
        [-28, -8],
        [-52, -35],
        [-29, -31],
        [5, -15],
        [61, 0],
        [6, 15],
        [-29, 31],
        [-52, 35],
        [-28, 8],
        [-57, 10],
      ],
      color,
      shadow,
    );
    poly(
      ctx,
      [
        [-15, -7],
        [33, -8],
        [57, 0],
        [33, 8],
        [-15, 7],
      ],
      light,
      shadow,
    );
    poly(
      ctx,
      [
        [19, -7],
        [40, -5],
        [49, 0],
        [28, 3],
      ],
      "#63465d",
    );
    for (const y of [-19, 19]) {
      rect(ctx, -25, y - 4, 24, 8, shadow);
      rect(ctx, -4, y - 2, 18, 4, "#f3a8af");
    }
  } else {
    poly(
      ctx,
      [
        [-64, -12],
        [-37, -10],
        [-34, -25],
        [28, -25],
        [63, -14],
        [63, -5],
        [8, -3],
        [8, 3],
        [63, 5],
        [63, 14],
        [28, 25],
        [-34, 25],
        [-37, 10],
        [-64, 12],
      ],
      color,
      shadow,
    );
    for (const y of [-22, 22]) {
      poly(
        ctx,
        [
          [-42, y - 8],
          [30, y - 8],
          [49, y],
          [30, y + 8],
          [-42, y + 8],
        ],
        "#45616e",
        shadow,
      );
      roundRect(-14, y - 5, 30, 10, 3, "#223e4b");
      rect(ctx, 20, y - 4, 15, 8, "#9cdbeb");
    }
    poly(
      ctx,
      [
        [-22, -8],
        [16, -13],
        [53, 0],
        [16, 13],
        [-22, 8],
      ],
      light,
      shadow,
    );
  }
  if (b.type === "citadel") {
    rect(ctx, -65, -29, 130, 6, "#172c48");
    for (let x = -60; x < 65; x += 14) rect(ctx, x, -29, 7, 2, "#ffe694");
    for (const x of [-44, 38]) {
      rect(ctx, x - 11, 16, 22, 10, "#142744");
      poly(
        ctx,
        [
          [x - 9, 26],
          [x + 9, 26],
          [x, 39 + 4 * Math.sin(game.clock * 21)],
        ],
        "#64efff",
      );
    }
  }
  // Glowing phase markers make the state legible without English labels.
  for (let i = 0; i < b.phase; i++) circle(ctx, -16 + i * 13, 1, 4, "#ffb46c", "#542e37", 1);
  ctx.restore();
  if (game.powers.freeze > 0) {
    circle(ctx, b.x, b.y, 72, null, "#b8f2ff", 3);
    label("FROZEN", b.x, b.y + 88, 12, "#d3faff", "center");
  }
}
function drawTank(t) {
  if (t.x < -40 || t.x > W + 40) return;
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.heavy) ctx.scale(1.88, 1.75);
  const body = t.heavy ? "#e74731" : t.friendly ? "#91bca0" : "#a08061",
    shadow = t.friendly ? "#395e53" : "#59473e";
  roundRect(-26, -5, 52, 15, 7, "#293d3d", "#182b30");
  for (let x = -18; x <= 18; x += 12) circle(ctx, x, 2, 5, "#66736a", "#b0b3a0");
  poly(
    ctx,
    [
      [-24, -7],
      [-18, -14],
      [16, -14],
      [24, -7],
      [22, 0],
      [-24, 0],
    ],
    body,
    shadow,
  );
  roundRect(-12, -18, 24, 12, 5, shadow, body);
  ctx.save();
  ctx.translate(0, -8);
  ctx.rotate(t.turret);
  rect(ctx, 0, -2, 27, 4, shadow);
  rect(ctx, 22, -3, 7, 6, body);
  ctx.restore();
  rect(ctx, -12, -20, 24, 3, "#263b3d");
  rect(ctx, -12, -20, 24 * clamp(t.hp / t.max, 0, 1), 3, t.friendly ? "#a9e5bc" : "#f1b478");
  if (t.friendly) label("ALLY", 0, -24, 9, "#d9ffe1", "center");
  ctx.restore();
}
function drawProjectile(s) {
  if (s.dead) return;
  const friendly = s.team === "friendly";
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(Math.atan2(s.vy, s.vx));
  if (s.kind === "laser") {
    line(ctx, -89, 0, 0, 0, "#734bff66", 13);
    line(ctx, -76, 0, 0, 0, "#11ffed", 6);
    line(ctx, -68, 0, 0, 0, "#ffffff", 2);
    circle(ctx, 0, 0, 4, "#ffffff");
  } else if (s.guided) {
    line(ctx, -36, 0, -6, 0, "#ccffff80", 4);
    line(ctx, -16, 0, 0, 0, "#ff982e", 6);
    poly(
      ctx,
      [
        [-7, -4],
        [6, -4],
        [13, 0],
        [6, 4],
        [-7, 4],
      ],
      "#f6ffff",
      "#325475",
    );
  } else if (s.kind === "bomb") {
    roundRect(-8, -4, 14, 8, 4, "#394f53", "#e1bf76");
    rect(ctx, -12, -5, 4, 10, "#eac078");
  } else if (s.kind === "shell") {
    circle(ctx, 0, 0, 5, "#ffb275", "#f9deb4", 1.5);
    line(ctx, -12, 0, -4, 0, "#e86d50aa", 3);
  } else {
    const color = friendly ? (s.kind === "support" ? "#a8f0ca" : "#ffe7a0") : "#ff846f";
    line(ctx, -11, 0, 4, 0, color, s.kind === "support" ? 3 : 2.5);
    circle(ctx, 3, 0, 2, color);
  }
  ctx.restore();
}
function drawPickup(p) {
  const [color, letter] = PICKUP_ART[p.kind];
  ctx.save();
  ctx.translate(p.x, p.y);
  circle(ctx, 0, 0, 15, "#1f3d45b5", color, 2);
  circle(ctx, 0, 0, 10, color);
  label(letter, 0, 5, 14, "#243f46", "center", "850");
  ctx.restore();
}
function drawRescue() {
  const r = game.rescue;
  if (r.state === "carrying") {
    label("SURVIVOR ABOARD", game.player.x, game.player.y - 30, 10, "#f8e5a5", "center");
    return;
  }
  if (r.state !== "search" || !r.target) return;
  const t = r.target;
  const x = t.x;
  if (t.x > W) {
    label("RESCUE →", W - 16, t.y - 20, 13, "#fff3bc", "right");
    return;
  }
  ctx.save();
  ctx.translate(x, t.y);
  circle(ctx, 0, 0, 47, null, "#ffefadbd", 1.5);
  ctx.fillStyle = "#e8b968";
  ctx.beginPath();
  ctx.arc(0, -23, 23, Math.PI, 0);
  ctx.lineTo(23, -23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#fff4ca";
  ctx.lineWidth = 1.4;
  for (const q of [-21, 0, 21]) {
    ctx.beginPath();
    ctx.moveTo(q, -23);
    ctx.lineTo(0, -2);
    ctx.stroke();
  }
  circle(ctx, 0, -2, 4, "#2c3c41");
  line(ctx, 0, 2, 0, 12, "#314950", 5);
  line(ctx, -6, 5, 6, 5, "#314950", 2);
  line(ctx, 0, 12, -4, 17, "#314950", 2);
  line(ctx, 0, 12, 4, 17, "#314950", 2);
  label("SOS", 0, 30, 11, "#fff1bb", "center");
  if (r.progress > 0) {
    rect(ctx, -22, 35, 44, 4, "#30494c");
    rect(ctx, -22, 35, 44 * clamp(r.progress / 0.55, 0, 1), 4, "#baf3b9");
  }
  ctx.restore();
}
function drawWeather() {
  const w = game.weather;
  if (w.kind === "crosswind" || w.kind === "storm") {
    ctx.save();
    ctx.globalAlpha = w.kind === "storm" ? 0.42 : 0.25;
    for (let i = 0; i < 70; i++) {
      const x =
        ((((i * 133 - game.clock * (w.kind === "storm" ? 270 : 360)) % (W + 80)) + W + 80) %
          (W + 80)) -
        40;
      const y =
        ((((i * 53 + game.clock * (w.kind === "storm" ? 285 : 32)) % (GROUND + 30)) + GROUND + 30) %
          (GROUND + 30)) -
        15;
      line(
        ctx,
        x,
        y,
        x + (w.kind === "storm" ? -9 : 31),
        y + (w.kind === "storm" ? 19 : 3),
        "#e1f0f1",
        1.15,
      );
    }
    ctx.restore();
  }
  if (w.kind === "fog") {
    for (let i = 0; i < 5; i++) {
      const y = 80 + i * 85 + Math.sin(game.clock * 0.7 + i) * 20,
        g = ctx.createLinearGradient(0, y - 44, 0, y + 44);
      g.addColorStop(0, "#d5e4dd00");
      g.addColorStop(0.5, "#d5e4dd45");
      g.addColorStop(1, "#d5e4dd00");
      rect(ctx, 0, y - 44, W, 88, g);
    }
  }
  if (w.strike) {
    const s = w.strike;
    rect(ctx, s.x - 27, 0, 54, GROUND, s.active ? "#e5f7ff48" : "#ffc67523");
    ctx.save();
    ctx.setLineDash([5, 7]);
    line(ctx, s.x - 27, 0, s.x - 27, GROUND, "#ffe8b3", 2);
    line(ctx, s.x + 27, 0, s.x + 27, GROUND, "#ffe8b3", 2);
    ctx.restore();
    if (s.active) {
      poly(
        ctx,
        [
          [s.x - 8, 0],
          [s.x + 15, 124],
          [s.x - 16, 196],
          [s.x + 14, 223],
          [s.x - 7, 342],
          [s.x + 6, GROUND],
          [s.x - 15, 347],
          [s.x + 2, 217],
          [s.x - 30, 189],
          [s.x + 3, 120],
        ],
        "#e4f8ff",
      );
    } else {
      label("⚠ LIGHTNING", s.x, 76, 12, "#fff0b9", "center");
    }
  }
}
function drawPlayer() {
  const p = game.player;
  if (p.immune <= 0 || Math.floor(p.immune * 18) % 2 === 0 || unfairOn) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.bank);
    ctx.scale(jetScale(), jetScale());
    if (!p.dock) {
      const trail =
        (game.mode === "flyout" ? 95 : unfairOn && input.turbo ? 48 : 20) +
        Math.sin(game.clock * 57) * 4;
      const flame = ctx.createLinearGradient(-26 - trail, 0, -26, 0);
      flame.addColorStop(0, "#0ddfff00");
      flame.addColorStop(0.6, "#16ceff");
      flame.addColorStop(1, "#faffff");
      poly(
        ctx,
        [
          [-26, -4],
          [-26 - trail, 0],
          [-26, 4],
        ],
        flame,
      );
      for (const sign of [-1, 1]) line(ctx, -25, sign * 4, -68, sign * 6, "#d5ffff68", 1);
    }
    if (usingSketch()) ctx.drawImage(designCanvas, -36, -18, 72, 36);
    else drawJet(ctx, game.plane, 0, 0, 0, 1);
    ctx.restore();
  }
  if (unfairOn || game.shield > 0)
    circle(ctx, p.x, p.y, 36 * jetScale(), "#65eaff16", "#9de5f1cf", 2);
  if (p.dock) label("REFUELING / REPAIRING", p.x, p.y - 24, 10, "#e6ffe1", "center");
  if (input.active && game.mode === "playing" && !p.dock) {
    const x = input.x,
      y = input.y;
    if (Math.hypot(x - p.x, y - p.y) > 12) {
      circle(ctx, x, y, 9, null, "#f3e8c88c");
      for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5])
        line(
          ctx,
          x + Math.cos(a) * 11,
          y + Math.sin(a) * 11,
          x + Math.cos(a) * 15,
          y + Math.sin(a) * 15,
          "#f3e8c8a0",
          1.2,
        );
    }
  }
}
function drawBossHud() {
  const b = game.boss;
  if (!b) return;
  roundRect(W / 2 - 175, 12, 350, 49, 7, "#14252edb", "#b99d74");
  label(
    b.name.toUpperCase() +
      "  " +
      (game.tally.bosses + 1) +
      "/" +
      mission().bosses.length +
      "  •  PHASE " +
      b.phase +
      "/3",
    W / 2,
    29,
    12,
    "#ffe1ab",
    "center",
  );
  rect(ctx, W / 2 - 159, 36, 318, 7, "#394849");
  const ratio = clamp(b.hp / b.max, 0, 1);
  rect(ctx, W / 2 - 159, 36, 318 * ratio, 7, ["#e1b76b", "#e5a05e", "#ef775e"][b.phase - 1]);
  for (const f of [1 / 3, 2 / 3]) rect(ctx, W / 2 - 159 + 318 * f, 34, 2, 11, "#1a292b");
  label(PHASE_NAMES[b.phase - 1], W / 2, 54, 9, "#e8e4d3", "center");
}
function drawPowers() {
  const hole = game.powers.hole;
  if (!hole) return;
  const g = ctx.createRadialGradient(hole.x, hole.y, 13, hole.x, hole.y, 70);
  g.addColorStop(0, "#111322");
  g.addColorStop(0.6, "#542c79b5");
  g.addColorStop(1, "#a279e100");
  circle(ctx, hole.x, hole.y, 70, g);
  circle(ctx, hole.x, hole.y, 34, "#111322", "#d7a8ff", 3);
  ctx.save();
  ctx.setLineDash([12, 8]);
  circle(ctx, hole.x, hole.y, 48, null, "#98e9eb", 2);
  ctx.restore();
}
function drawOverlay() {
  if (game.approach) {
    const a = game.approach;
    const name = BOSS_TYPES[mission().bosses[game.tally.bosses]].name;
    roundRect(260, 12, 380, 40, 7, "#241e23ef", "#ef9068");
    label(
      "BOSS INCOMING  ·  " + name + "  ·  " + Math.ceil(a.time) + "s",
      450,
      37,
      16,
      "#ffd59c",
      "center",
      "850",
    );
  }
  if (game.mode !== "paused") return;
  rect(ctx, 0, 0, W, H, "#0b1b2585");
  roundRect(230, 185, 440, 130, 12, "#14282fe8", "#8ea49f");
  label("SORTIE PAUSED", 450, 240, 30, "#f4e8cf", "center", "850");
  label("Select Resume or press P.", 450, 278, 16, "#d5e2d7", "center");
}
function draw() {
  background();
  drawShore();
  for (const b of game.buildings) drawBuilding(ctx, b);
  for (const c of game.carriers) drawCarrier(ctx, c, game.clock);
  if (game.gate) drawGate(game.gate);
  drawCrossing();
  for (const t of game.tanks) drawTank(t);
  for (const t of game.support.friendlyTanks) drawTank(t);
  for (const e of game.enemies) drawEnemy(e);
  if (game.boss) drawBoss(game.boss);
  for (const w of game.support.wingmen) {
    if (w.life < 2 && Math.floor(w.life * 8) % 2 === 0) continue;
    drawAircraft(w.x, w.y, "fighter", "#8cc9b4", false, 0.78);
    label("ALLY", w.x, w.y - 22, 9, "#d7f3df", "center");
  }
  for (const p of game.pickups) drawPickup(p);
  for (const s of game.projectiles) drawProjectile(s);
  drawPowers();
  drawWeather();
  drawPlayer();
  if (mission().night) drawSight();
  drawRescue();
  for (const p of game.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    circle(ctx, p.x, p.y, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  drawEncounterHud();
  drawBossHud();
  drawOverlay();
}
