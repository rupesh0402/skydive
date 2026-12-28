// Battlefield terrain: each building's silhouette is also its collision shape.
// The previous unconnected art helpers are replaced by these stable, wired designs.
const BUILDING_TYPES = ["castle", "command", "hangar", "factory", "tower", "radar", "hotel"];
function makeBuilding(type, x = W + 45) {
  const sizes = {
    castle: [170, 146],
    command: [112, 174],
    hangar: [145, 82],
    factory: [155, 128],
    tower: [100, 196],
    radar: [122, 127],
    hotel: [110, 193],
  };
  const [baseW, baseH] = sizes[type];
  const w = baseW + Math.round(random(-12, 12)),
    h = baseH + Math.round(random(-12, 12));
  // Boxes are relative to the building's left and the ground (top is negative).
  const box = (left, width, height, bottom = 0) => ({
    left: left * w,
    w: width * w,
    h: height * h,
    bottom: bottom * h,
  });
  const shapes = {
    castle: [box(0, 0.24, 1), box(0.24, 0.52, 0.66), box(0.76, 0.24, 1)],
    command: [box(0, 0.7, 0.9), box(0.18, 0.44, 1), box(0.7, 0.3, 0.63)],
    hangar: [box(0, 1, 0.72), box(0.15, 0.7, 1, 0.75)],
    factory: [box(0, 1, 0.56), box(0.13, 0.13, 1), box(0.72, 0.12, 0.85)],
    radar: [box(0, 1, 0.39), box(0.35, 0.3, 0.7), box(0.19, 0.62, 1, 0.65)],
    hotel: [box(0, 1, 0.72), box(0.15, 0.7, 0.9), box(0.31, 0.38, 1)],
    tower: [box(0, 1, 0.35), box(0.34, 0.32, 0.84), box(0.15, 0.7, 1, 0.75)],
  };
  return { id: ++game.id, type, x, w, h, shapes: shapes[type] };
}
function makeCarrier(x = W + 45) {
  return { id: ++game.id, x, w: 250 };
}
function updateWorld(dt) {
  game.worldTimer -= dt;
  // Reserve the approach upstream. Existing objects always scroll away naturally.
  const beforeBoss = game.wave % 3 === 2;
  const flagship = game.carriers.some((c) => c.vikrant);
  const openWater = game.approach || flagship || (beforeBoss && game.waveTimer < 1);
  if (game.worldTimer <= 0 && !openWater) {
    const index = game.worldSequence++;
    if (index % 4 === 3 && !(beforeBoss && game.waveTimer < 9) && !game.carriers.length) {
      game.carriers.push(makeCarrier());
      game.worldTimer = 4.1; // extra runway clearance after a carrier
    } else {
      // Rotate through all styles, with deterministic size variation.
      const type = BUILDING_TYPES[(index - Math.floor(index / 4)) % BUILDING_TYPES.length];
      game.buildings.push(makeBuilding(type));
      game.worldTimer = 3.0;
    }
  }
  for (const b of game.buildings) b.x -= SPEED * dt;
  for (const c of game.carriers) sailCarrier(c, dt);
  game.buildings = game.buildings.filter((b) => b.x + b.w > -60);
  game.carriers = game.carriers.filter((c) => c.x + c.w > -60);
}
function collideWorld() {
  const p = game.player;
  if (p.dock) return;
  let highest = GROUND;
  for (const b of game.buildings) {
    if (p.x + 23 <= b.x || p.x - 23 >= b.x + b.w) continue;
    for (const s of b.shapes) {
      const x = b.x + s.left,
        top = GROUND - s.h;
      if (p.x + 23 > x && p.x - 23 < x + s.w && p.y + 12 > top && p.y - 12 < GROUND - s.bottom)
        highest = Math.min(highest, top);
    }
  }
  if (highest < GROUND) {
    damage(35, "Terrain collision");
    p.y = Math.max(25, highest - 14);
  }
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function poly(ctx, points, color, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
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
function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function circle(ctx, x, y, radius, color, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function drawBuilding(ctx, b) {
  const { w, h } = b;
  ctx.save();
  ctx.translate(b.x, GROUND);
  // Foundations: exposed light edge and shadow on the far side.
  const wall = (s, color, shade) => {
    rect(ctx, s.left, -s.h, s.w, s.h - s.bottom, color);
    rect(
      ctx,
      s.left + s.w - Math.min(11, s.w * 0.17),
      -s.h,
      Math.min(11, s.w * 0.17),
      s.h - s.bottom,
      shade,
    );
    rect(ctx, s.left, -s.h, s.w, 4, "#b6b7a2");
  };
  switch (b.type) {
    case "castle": {
      const stone = "#85897b",
        dark = "#575f58";
      // Keep, battlements, stone seams, slit windows and arched gate.
      for (const s of b.shapes) {
        // Battlements reach exactly the collision roof.
        const top = -s.h;
        rect(ctx, s.left, top + 9, s.w, s.h - 9, stone);
        rect(ctx, s.left + s.w - 8, top + 9, 8, s.h - 9, dark);
        const count = Math.max(2, Math.round(s.w / 15));
        for (let i = 0; i < count; i++)
          rect(ctx, s.left + (s.w * i) / count, top, (s.w / count) * 0.58, 12, "#a7ab96");
        for (let y = top + 23; y < -8; y += 15) {
          line(ctx, s.left + 1, y, s.left + s.w - 2, y, "#68716a");
          for (let x = s.left + 12 + (Math.round(y / 15) % 2) * 5; x < s.left + s.w; x += 21)
            line(ctx, x, y, x, y + 14, "#68716a");
        }
      }
      for (const x of [w * 0.1, w * 0.9]) {
        rect(ctx, x - 3, -h + 27, 6, 21, "#323f3e");
        rect(ctx, x - 2, -h + 27, 2, 16, "#d5b36b");
      }
      ctx.fillStyle = "#343c37";
      ctx.beginPath();
      ctx.arc(w / 2, -24, 16, Math.PI, 0);
      ctx.lineTo(w / 2 + 16, 0);
      ctx.lineTo(w / 2 - 16, 0);
      ctx.closePath();
      ctx.fill();
      for (let x = w / 2 - 11; x < w / 2 + 16; x += 7) line(ctx, x, -23, x, 0, "#8a7760", 2);
      break;
    }
    case "command":
      b.shapes.forEach((s) => wall(s, "#657c78", "#3d5556"));
      for (const s of b.shapes)
        for (let y = -s.h + 13; y < -25; y += 21) {
          rect(ctx, s.left + 9, y, Math.max(3, s.w - 23), 8, "#28444b");
          rect(ctx, s.left + 9, y, Math.max(3, s.w - 23), 2, "#a2c1bc");
        }
      rect(ctx, w * 0.31, -h + 13, w * 0.12, 11, "#d4b36c");
      rect(ctx, w * 0.13, -25, 24, 25, "#35494b");
      break;
    case "hangar":
      wall(b.shapes[0], "#727e73", "#4b5d56");
      poly(
        ctx,
        [
          [0, -h * 0.72],
          [w * 0.15, -h],
          [w * 0.85, -h],
          [w, -h * 0.72],
        ],
        "#a2ada0",
        "#495d58",
      );
      rect(ctx, w * 0.15, -h * 0.62, w * 0.7, h * 0.62, "#304342");
      for (let x = w * 0.19; x < w * 0.84; x += 13) line(ctx, x, -h * 0.62, x, 0, "#667c72", 2);
      rect(ctx, w * 0.2, -h * 0.69, w * 0.6, 4, "#d5bc79");
      break;
    case "factory":
      wall(b.shapes[0], "#857d66", "#5e5c4c");
      for (const s of b.shapes.slice(1)) {
        rect(ctx, s.left, -s.h, s.w, s.h - h * 0.56, "#735e53");
        rect(ctx, s.left - 2, -s.h, s.w + 4, 5, "#3d4b48");
        rect(ctx, s.left + s.w * 0.5, -s.h + 5, s.w * 0.5, s.h - h * 0.56 - 5, "#574a47");
      }
      for (let x = 15; x < w - 13; x += 29) {
        rect(ctx, x, -h * 0.42, 16, 11, "#303f3b");
        rect(ctx, x, -h * 0.42, 16, 2, "#cba665");
      }
      rect(ctx, w * 0.42, -26, 24, 26, "#353e3c");
      break;
    case "radar":
      wall(b.shapes[0], "#547286", "#33445b");
      line(ctx, w / 2, -h * 0.38, w / 2, -h * 0.78, "#29425d", 10);
      ctx.save();
      ctx.translate(w / 2, -h * 0.92);
      ctx.rotate(-0.32);
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.3, 0, Math.PI);
      ctx.fillStyle = "#e2eeef";
      ctx.fill();
      line(ctx, -w * 0.29, 0, w * 0.29, 0, "#357493", 4);
      line(ctx, 0, 23, 0, -10, "#445d6e", 3);
      circle(ctx, 0, -10, 4, "#ff6f44");
      ctx.restore();
      break;
    case "hotel":
      for (const s of b.shapes) {
        wall(s, "#24638a", "#163450");
        for (let y = -s.h + 8; y < -8; y += 12)
          for (let x = s.left + 4; x < s.left + s.w - 8; x += 10)
            rect(ctx, x, y, 7, 8, Math.sin(x + y) > 0.67 ? "#ffca68" : "#67caed");
      }
      break;
    case "tower":
      wall(b.shapes[0], "#78887b", "#4b625c");
      wall(b.shapes[1], "#849589", "#51675d");
      wall(b.shapes[2], "#6c817f", "#46595a");
      rect(ctx, w * 0.19, -h + 9, w * 0.62, 9, "#b5d5ca");
      rect(ctx, w * 0.19, -h + 21, w * 0.62, 5, "#2c474d");
      for (let x = w * 0.24; x < w * 0.79; x += 12) rect(ctx, x, -h + 8, 2, 19, "#4a6a69");
      rect(ctx, w * 0.43, -h * 0.68, w * 0.14, 10, "#d5b26a");
      rect(ctx, w * 0.38, -23, w * 0.24, 23, "#394e47");
      break;
  }
  rect(ctx, 0, -5, w, 5, "#3d514b");
  ctx.restore();
}
function drawCarrier(ctx, c, time) {
  ctx.save();
  ctx.translate(c.x, 0);
  // Broken foam and a tapered reflection leave the open water visible.
  for (let i = 0; i < 34; i++) {
    const progress = (i * 0.37 + time * 0.68) % 1;
    const x = 16 + ((i * 83) % (c.w - 22)) - progress * 40;
    rect(ctx, x, 460 + progress * 16, 11 + (i % 7), 1.6, "#e2ffff8c");
  }
  const hull = ctx.createLinearGradient(0, 415, 0, 463);
  hull.addColorStop(0, "#779bb0");
  hull.addColorStop(0.42, "#294b66");
  hull.addColorStop(0.92, "#122339");
  hull.addColorStop(1, "#cc674c");
  poly(
    ctx,
    [
      [0, 414],
      [c.w, 414],
      [c.w - 27, 461],
      [33, 461],
    ],
    hull,
    "#243b42",
  );
  poly(
    ctx,
    [
      [0, 414],
      [c.w, 414],
      [c.w - 8, 422],
      [17, 422],
    ],
    "#a5bbae",
  );
  rect(ctx, 18, 408, c.w - 36, 5, "#9fdebd");
  for (let x = 16; x < c.w - 20; x += 25) rect(ctx, x, 411, 9, 2, "#f4e8bd");
  // Deck island is in the background: it doesn't obstruct the runway.
  rect(ctx, c.w - 42, 389, 22, 19, "#49616b");
  rect(ctx, c.w - 41, 392, 20, 5, "#add6d4");
  line(ctx, c.w - 31, 389, c.w - 31, 380, "#adc5c6", 2);
  circle(ctx, c.w - 31, 380, 2, "#b5f0d0");
  ctx.fillStyle = "#d2efda";
  ctx.font = "bold 10px Arial, sans-serif";
  ctx.textAlign = "center";
  if (c.vikrant) {
    rect(ctx, 24, 426, c.w - 48, 21, "#132e49");
    for (let i = 0; i < 5; i++) rect(ctx, 38 + i * 12, 430, 6, 5, "#88def5");
    rect(ctx, c.w - 69, 376, 35, 12, "#243e59");
    rect(ctx, c.w - 66, 379, 28, 4, "#79edff");
    line(ctx, c.w - 53, 376, c.w - 53, 352, "#cfe9ef", 2);
    ["#ff922f", "#ffffff", "#31ad62"].forEach((color, i) =>
      rect(ctx, c.w - 52, 352 + i * 4, 21, 4, color),
    );
    circle(ctx, c.w - 42, 358, 1.7, "#16398f");
    ctx.font = "bold 13px Arial, sans-serif";
    ctx.fillStyle = "#effaff";
    ctx.fillText("INS VIKRANT  •  R11", c.w / 2, 441);
    rect(ctx, c.w / 2 - 73, 385, 146, 19, "#0c243ddb");
    ctx.fillStyle = "#8cffca";
    ctx.fillText(c.station > 0 ? "REPAIR + REFUEL" : "DEPARTING", c.w / 2, 400);
  } else ctx.fillText("REFUEL  +  REPAIR", c.w / 2, 438);
  ctx.restore();
}
