function drawSpecialEnemy(e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.type === "rotor") {
    const span = 40 * Math.cos(e.age * 41);
    line(ctx, -6, -9, -6, -20, "#202c38", 3);
    line(ctx, -6 - span, -20, -6 + span, -20, "#10243b", 3);
    line(ctx, 9, 0, 37, -9, "#394937", 6);
    circle(ctx, 36, -9, 6, null, "#deec89", 2);
    roundRect(-29, -12, 48, 25, 11, "#5b722e", "#1e3041");
    poly(
      ctx,
      [
        [-27, 2],
        [-23, -9],
        [-9, -9],
        [-5, 2],
      ],
      "#86dcff",
      "#0b233d",
    );
    rect(ctx, 0, -8, 13, 8, "#2a3934");
    line(ctx, -15, 9, -15, 17, "#182d36", 2);
    line(ctx, 6, 9, 6, 17, "#182d36", 2);
    line(ctx, -25, 17, 13, 17, "#182d36", 3);
    line(ctx, -17, 7, -35, 10, "#33394b", 4);
  } else if (e.type === "delta") {
    poly(
      ctx,
      [
        [-36, 0],
        [25, -17],
        [17, -4],
        [30, 0],
        [17, 5],
        [25, 17],
      ],
      "#39255b",
      "#b68aff",
    );
    poly(
      ctx,
      [
        [-33, 0],
        [18, -9],
        [5, 0],
        [18, 8],
      ],
      "#9062dd",
    );
    line(ctx, -14, 0, 18, 0, "#ff98c3", 2);
    line(ctx, 25, 0, 42, 0, "#ff7727", 4);
  } else {
    for (const side of [-1, 1]) {
      line(ctx, 0, 0, side * 14, -5, "#3c3540", 5);
      line(ctx, side * 14 - 9, -8, side * 14 + 9, -8, "#303542", 2);
      circle(ctx, side * 14, -4, 3, "#f65532");
    }
    roundRect(-11, -5, 22, 13, 5, "#132433", "#ffa849");
    circle(ctx, -5, 1, 4, "#ff4d2d");
    circle(ctx, -6, 0, 1.5, "white");
  }
  ctx.restore();
}
function drawParatrooper(s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(Math.sin(s.life * 2 + s.phase) * 0.12);
  for (let i = -2; i <= 2; i++) {
    const x = i * 11;
    line(ctx, x, -25, 0, 0, "#e9ffff", 1);
    arch(x, -23, 12, 21 - Math.abs(i) * 4, i % 2 ? "#0c7f71" : "#60e4af");
  }
  circle(ctx, 0, -3, 5, "#503a30");
  arch(0, -4, 12, 7, "#335e46");
  rect(ctx, -5, 1, 10, 13, "#123943");
  rect(ctx, -5, 3, 10, 4, "#47ffc6");
  for (const side of [-1, 1]) line(ctx, side * 2, 13, side * 5, 21, "#183745", 4);
  line(ctx, 0, 5, 17, 1, "#172b37", 3);
  rect(ctx, 6, 3, 3, 6, "#172b37");
  ctx.restore();
  roundRect(s.x - 18, s.y + 24, 36, 14, 4, "#093d36dd");
  label("+" + Math.ceil(s.life) + "s", s.x, s.y + 35, 11, "#95ffe4", "center");
}
function drawGate(g) {
  ctx.save();
  ctx.translate(g.x, g.y);
  circle(ctx, 0, 0, 35, "#ffc23a1c", "#ffd559", 4);
  circle(ctx, 0, 0, 30, null, "#fffad2", 1.5);
  ctx.rotate(game.clock * 1.7);
  for (let i = 0; i < 4; i++) {
    rect(ctx, -3, -42, 6, 11, "#fff9ad");
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();
  roundRect(g.x - 31, g.y + 44, 62, 17, 5, "#5c360bbc");
  label("+350", g.x, g.y + 57, 12, "#ffe585", "center");
}

function drawFlagship(b, color) {
  if (b.type === "ship") {
    poly(
      ctx,
      [
        [-90, -7],
        [92, -7],
        [66, 30],
        [-69, 30],
      ],
      "#223852",
      "#aac7ce",
    );
    rect(ctx, -74, 9, 146, 6, "#ac3d34");
    rect(ctx, -35, -24, 57, 17, color);
    rect(ctx, -19, -37, 34, 14, "#283e53");
    rect(ctx, -16, -34, 28, 5, "#ffb459");
    line(ctx, -8, -37, -8, -58, "#b8cedd", 3);
    line(ctx, -20, -49, 5, -49, "#b8cedd", 3);
    for (const x of [-55, 49]) {
      circle(ctx, x, -9, 10, color);
      line(ctx, x, -12, x + 25, -23, "#b1bfcf", 5);
    }
    for (let i = 0; i < 12; i++)
      rect(ctx, -85 + i * 14, 30 + Math.sin(i + b.age * 6) * 2, 11, 3, "#c4ffff");
  } else {
    poly(
      ctx,
      [
        [-80, -24],
        [15, -9],
        [10, 10],
        [-75, -13],
      ],
      color,
    );
    circle(ctx, -70, -18, 13, null, "#ccdbdc", 2);
    ctx.save();
    ctx.translate(-70, -18);
    ctx.rotate(b.age * 19);
    line(ctx, -12, 0, 12, 0, "white", 3);
    ctx.restore();
    rect(ctx, -3, -33, 6, 22, "#223345");
    const rotor = 72 * Math.cos(b.age * 28);
    line(ctx, -rotor, -33, rotor, -33, "#f4e8dc", 4);
    poly(
      ctx,
      [
        [-34, -15],
        [29, -19],
        [60, 2],
        [47, 18],
        [-20, 19],
      ],
      color,
      "#162c35",
    );
    poly(
      ctx,
      [
        [14, -14],
        [28, -14],
        [49, 0],
        [16, 0],
      ],
      "#142c43",
      "#83e4ff",
    );
    for (const x of [-14, 31]) line(ctx, x, 16, x, 25, "#142c43", 4);
    line(ctx, -24, 25, 45, 25, "#172837", 4);
  }
}
function drawShore() {
  const shore = game.sea ? Math.max(0, (((game.approach?.time || 0) - 6.5) * W) / 2.5) : W;
  if (!shore) return;
  rect(ctx, 0, GROUND, shore, 40, mission().night ? "#182136" : "#425950");
  rect(ctx, 0, GROUND, shore, 5, "#76ab63");
  for (let x = -((game.distance * 10) % 65); x < shore - 30; x += 65)
    rect(ctx, x, 480, 30, 3, "#ffc973");
}
function drawNight() {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, "#020b28");
  sky.addColorStop(0.6, "#192558e6");
  sky.addColorStop(1, "#91376da8");
  rect(ctx, 0, 0, W, 460, sky);
  for (let i = 0; i < 92; i++)
    circle(ctx, (i * 137) % 900, (i * i * 17) % 234, i % 3 === 0 ? 1.1 : 0.6, "#ebfcff");
  circle(ctx, 716, 97, 23, "#fff3d6");
}
function drawSight() {
  const p = game.player;
  circle(ctx, p.x - 22, p.y - 8, 3, "#ff5441");
  circle(ctx, p.x - 14, p.y + 12, 3, "#54ffc0");
  const beam = ctx.createLinearGradient(p.x + 27, 0, p.x + 265, 0);
  beam.addColorStop(0, "#cdffff94");
  beam.addColorStop(1, "#9beaff00");
  poly(
    ctx,
    [
      [p.x + 27, p.y],
      [p.x + 265, p.y - 32],
      [p.x + 265, p.y + 32],
    ],
    beam,
  );
  const target = nearest(
    p,
    [...game.enemies, game.boss].filter((t) => t && t.x > p.x + 32 && Math.abs(p.y - t.y) < t.ry),
  );
  if (target) {
    line(ctx, p.x + 38, p.y, target.x, p.y, "#62ffcc94");
    circle(ctx, target.x, p.y, 10, null, "#7bffcb", 2);
  }
}

function drawRepairCrew(e) {
  if (e.retreat || !game.boss) return;
  const b = game.boss;
  label(
    "REPAIR · " + Math.ceil((1 - e.delivery) * 3) + "s",
    e.x,
    e.y - 34,
    12,
    "#ffcf91",
    "center",
  );
  if (!e.delivery) return;
  for (const side of [-1, 1]) {
    const x = e.x + side * 12,
      y = e.y + 12,
      tx = b.x + side * 22,
      ty = b.y - 15;
    line(ctx, x, y, tx, ty, "#ffaf65", 1.6);
    const px = lerp(x, tx, e.delivery),
      py = lerp(y, ty, e.delivery);
    circle(ctx, px, py - 6, 4, "#ffb053", "#361823");
    rect(ctx, px - 4, py - 2, 8, 9, "#fc533a");
    for (const d of [-1, 1]) line(ctx, px + d * 2, py + 5, px + d * 5, py + 12, "#201d30", 3);
  }
}
