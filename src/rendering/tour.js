// Distant landmarks move more slowly than the playable foreground.
// Coordinates are relative to the middle of each landmark at ground level.
const stops = [
  ["Paris", "Eiffel Tower", eiffel],
  ["China", "Great Wall", greatWall],
  ["India", "Taj Mahal", taj],
  ["Jordan", "Petra", petra],
  ["Italy", "Colosseum", colosseum],
  ["Peru", "Machu Picchu", andes],
  ["Mexico", "Chichén Itzá", pyramid],
  ["Brazil", "Christ the Redeemer", rio],
];
function arch(x, y, w, h, color) {
  rect(ctx, x - w / 2, y - h + w / 2, w, h - w / 2, color);
  ctx.beginPath();
  ctx.arc(x, y - h + w / 2, w / 2, Math.PI, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function eiffel() {
  const iron = mission().night ? "#ffd682" : "#294564";
  for (const sign of [-1, 1]) {
    const levels = [
      [97, 0],
      [52, -81],
      [25, -152],
      [9, -236],
      [4, -304],
    ];
    for (let i = 1; i < levels.length; i++) {
      const [x, y] = levels[i - 1],
        [u, v] = levels[i];
      for (const d of [-1, 1])
        line(ctx, sign * (x + d * x * 0.23), y, sign * (u + d * u * 0.23), v, iron, 4);
      for (let j = 0; j < 6; j++) {
        const k = lerp(x, u, j / 6),
          l = lerp(x, u, (j + 1) / 6);
        for (const d of [-1, 1])
          line(
            ctx,
            sign * k * (1 + 0.23 * d),
            lerp(y, v, j / 6),
            sign * l * (1 - 0.23 * d),
            lerp(y, v, (j + 1) / 6),
            iron,
            1.6,
          );
      }
    }
  }
  ctx.beginPath();
  ctx.arc(0, 9, 79, Math.PI, Math.PI * 2);
  ctx.strokeStyle = iron;
  ctx.lineWidth = 8;
  ctx.stroke();
  for (const [w, y] of [
    [150, -91],
    [82, -157],
    [29, -301],
  ]) {
    rect(ctx, -w / 2, y, w, 9, iron);
    rect(ctx, -w / 2, y, w, 2, "#ffc47b");
    for (let x = -w / 2 + 3; x < w / 2; x += 8) rect(ctx, x, y + 4, 3, 2, "#ffcc78");
  }
  line(ctx, 0, -295, 0, -334, iron, 3);
  circle(ctx, 0, -334, 3, "#ff885c");
}
function greatWall() {
  for (let i = -3; i <= 3; i++) {
    const x = 84 * i,
      y = -132 - 48 * Math.cos(i * 1.75);
    const next = -132 - 48 * Math.cos((i + 1) * 1.75);
    poly(
      ctx,
      [
        [x, y],
        [x + 84, next],
        [x + 84, 0],
        [x, 0],
      ],
      "#967654",
    );
    line(ctx, x, y, x + 84, next, "#ffcd83", 9);
    for (let j = 0; j < 8; j++)
      rect(ctx, x + j * 10, lerp(y, next, j / 8.4) - 11, 6, 10, "#d49151");
    if (i % 2 === 0) {
      rect(ctx, x - 24, y - 47, 48, 85, "#795844");
      rect(ctx, x - 24, y - 47, 34, 85, "#cb905c");
      for (let j = -1; j <= 1; j++) arch(x + j * 12, y - 23, 6, 14, "#453e38");
      poly(
        ctx,
        [
          [x - 35, y - 43],
          [x - 17, y - 56],
          [x, y - 68],
          [x + 30, y - 44],
        ],
        "#344e51",
      );
    }
  }
}
function taj() {
  const ivory = "#fff1d2",
    shade = "#b38f82";
  for (const s of [-1, 1]) {
    for (const x of [127, 163]) {
      rect(ctx, s * x - 6, -178, 12, 178, ivory);
      for (let h = 55; h < 180; h += 39) rect(ctx, s * x - 10, -h, 20, 5, shade);
      arch(s * x, -176, 18, 21, ivory);
      line(ctx, s * x, -197, s * x, -208, shade, 2);
    }
    rect(ctx, s * 77 - 34, -112, 68, 112, ivory);
    arch(s * 79, -112, 43, 47, ivory);
    for (const x of [65, 91]) for (const y of [-10, -62]) arch(s * x, y, 16, 40, shade);
  }
  rect(ctx, -55, -140, 110, 140, ivory);
  circle(ctx, 0, -174, 51, ivory);
  poly(
    ctx,
    [
      [-44, -199],
      [0, -244],
      [44, -199],
    ],
    ivory,
  );
  line(ctx, 0, -235, 0, -259, "#e59f3b", 4);
  for (let i = -3; i <= 3; i++) line(ctx, 0, -240, i * 13, -147, "#dec1a2", 1);
  arch(0, 0, 72, 119, shade);
  arch(0, 0, 54, 107, "#36516b");
  rect(ctx, -179, -9, 358, 9, ivory);
}
function petra() {
  for (const s of [-1, 1])
    poly(
      ctx,
      [
        [s * 88, 0],
        [s * 130, -229],
        [s * 179, -260],
        [s * 233, -205],
        [s * 268, 0],
      ],
      "#b55d40",
    );
  rect(ctx, -125, -198, 250, 198, "#b65e44");
  for (const y of [0, -104]) {
    for (let i = -2; i <= 2; i++) arch(i * 44, y, 29, 78, "#643c42");
    for (let i = -3; i <= 3; i++) {
      rect(ctx, i * 37 - 5, y - 88, 12, 88, "#ffb37e");
      rect(ctx, i * 37 - 8, y - 90, 18, 9, "#ffcc91");
    }
    rect(ctx, -128, y - 103, 256, 11, "#ffb47a");
    poly(
      ctx,
      [
        [-120, y - 103],
        [0, y - 141],
        [120, y - 103],
      ],
      "#ee945e",
    );
  }
  arch(0, -185, 48, 62, "#fdba83");
}
function colosseum() {
  for (let j = 0; j < 4; j++) {
    const y = -j * 42;
    for (let i = -6; i <= 6 - j; i++) {
      const x = i * 26;
      rect(ctx, x - 13, y - 42, 26, 42, i > 2 ? "#bb7550" : "#e2ad73");
      arch(x, y - 4, 17, 31, "#624950");
      rect(ctx, x - 13, y - 42, 26, 4, "#ffce8e");
    }
  }
}
function andes() {
  poly(
    ctx,
    [
      [-230, 0],
      [-86, -109],
      [-46, -258],
      [0, -291],
      [53, -208],
      [96, -92],
      [196, 0],
    ],
    "#355e57",
  );
  poly(
    ctx,
    [
      [-46, -258],
      [0, -291],
      [-4, -193],
      [-82, -102],
    ],
    "#759859",
  );
  for (let j = 0; j < 8; j++) {
    const w = 440 - j * 39;
    rect(ctx, -w / 2, -j * 16, w, 16, "#806c4c");
    rect(ctx, -w / 2, -j * 16, w, 6, "#b4c65d");
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 38,
      y = -122 + Math.abs(i) * 17;
    rect(ctx, x - 15, y - 20, 30, 25, "#c8ac78");
    rect(ctx, x - 4, y - 14, 8, 15, "#504839");
    poly(
      ctx,
      [
        [x - 16, y - 20],
        [x, y - 34],
        [x + 16, y - 20],
      ],
      "#897352",
    );
  }
}
function pyramid() {
  for (let i = 0; i < 10; i++) {
    const w = 356 - i * 29;
    rect(ctx, -w / 2, -16 * i - 16, w, 16, "#d7aa6e");
    rect(ctx, -w / 2, -16 * i - 16, w, 5, "#ffda90");
  }
  rect(ctx, -39, -199, 78, 39, "#efc482");
  rect(ctx, -45, -206, 90, 9, "#aa774c");
  rect(ctx, -10, -190, 20, 30, "#3b4054");
  for (let i = 0; i < 32; i++) rect(ctx, -39 + i * 0.6, -5 * i - 5, 78 - i * 1.2, 3, "#836445");
}
function rio() {
  poly(
    ctx,
    [
      [-217, 0],
      [-70, -116],
      [-37, -131],
      [47, -131],
      [184, 0],
    ],
    "#196459",
  );
  rect(ctx, -35, -156, 70, 32, "#385566");
  poly(
    ctx,
    [
      [-40, -156],
      [-17, -265],
      [-111, -282],
      [-111, -296],
      [-17, -293],
      [0, -299],
      [20, -293],
      [111, -296],
      [111, -282],
      [19, -265],
      [37, -156],
    ],
    "#f6ebd3",
  );
  arch(0, -295, 27, 33, "#e3decd");
  poly(
    ctx,
    [
      [0, -292],
      [20, -266],
      [37, -156],
      [5, -156],
    ],
    "#acb9b3",
  );
  for (let i = -2; i <= 2; i++) line(ctx, i * 4, -269, i * 14, -158, "#9ba8b0", 2);
}
const tourStride = 1620;
function tourPosition() {
  if (game.stage === 1) return { index: 0, x: 660 - 155 * Math.sin(game.clock * 0.1) };
  const progress = game.distance * 6.5 + 590;
  return {
    index: (mission().stop + Math.floor(progress / tourStride)) % stops.length,
    x: 1250 - (progress % tourStride),
  };
}
function drawTour() {
  const { index, x } = tourPosition();
  ctx.save();
  ctx.translate(x, 431);
  ctx.globalAlpha = 0.88;
  stops[index][2]();
  ctx.restore();
  if (x > 0 && x < W) {
    roundRect(12, 12, 202, 29, 7, "#0a263ecf");
    label(stops[index][0] + "  /  " + stops[index][1], 22, 31, 12, "#ffedc4");
  }
}
