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
