function drawCrossing() {
  const s = game.escort;
  if (s?.state === "moving") {
    rect(ctx, 0, 449, W, 24, "#253440");
    for (let x = 0; x < W; x += 37) rect(ctx, x, 461, 18, 2, "#bfb595");
    line(ctx, crossing.exit, 451, crossing.exit, 387, "#93fff1", 3);
    poly(
      ctx,
      [
        [585, 387],
        [625, 397],
        [585, 406],
      ],
      "#58ffc4",
    );
    if (s.mortar <= 1.5) {
      const x = s.x;
      ctx.save();
      ctx.setLineDash([7, 6]);
      line(ctx, 756, 420, x, 422, "#ff5241", 3);
      ctx.restore();
      circle(ctx, x, 422, 40, "#ff331733", "#ff713f", 3);
      circle(ctx, x, 422, 12 + 32 * s.mortar, null, "#ffb44a", 2);
      roundRect(x - 59, 355, 118, 24, 4, s.cover ? "#07574a" : "#9c241d");
      label(s.cover ? "PROTECTED" : "COVER  •  C", x, 372, 14, "white", "center");
    }
  }
  for (const unit of game.troops) {
    if (!unit.grounded) {
      drawParatrooper(unit);
      continue;
    }
    ctx.save();
    ctx.translate(unit.x, 450);
    ctx.scale(1, s.cover ? 0.48 : 1);
    const stride = 6 * Math.sin(game.clock * 15 + unit.slot);
    for (const sign of [-1, 1]) line(ctx, 0, -11, sign * stride, 0, "#122e33", 5);
    rect(ctx, -6, -25, 13, 16, "#11534b");
    rect(ctx, -5, -23, 10, 5, "#62ffd1");
    circle(ctx, 1, -30, 6, "#915e3d");
    arch(0, -30, 15, 9, "#42ddba");
    line(ctx, 1, -20, 17, -24, "#0d202b", 4);
    ctx.restore();
  }
  for (const t of game.tanks) {
    if (!t.heavy || t.dead || t.retreat) continue;
    roundRect(t.x - 48, t.y - 63, 96, 21, 5, "#451915");
    label("BASTION", t.x, t.y - 48, 12, "#ffd59a", "center");
    const drone = game.enemies.find((e) => e.repair && !e.dead && !e.retreat);
    if (drone) {
      if (drone.service < 1) line(ctx, drone.x, drone.y, t.x, t.y - 24, "#fc9b45", 3);
      roundRect(drone.x - 46, drone.y - 39, 92, 18, 4, "#5c2e14");
      label(
        "REPAIR  +" + Math.ceil(drone.service) + "s",
        drone.x,
        drone.y - 26,
        11,
        "#ffcd79",
        "center",
      );
    }
    const p = game.player;
    if (!p.dock && p.bombCooldown <= 0) {
      const fall = Math.max(0, t.y - t.ry - p.y - 17);
      const impact = p.x + 10 + (85 * (Math.sqrt(150 * 150 + 250 * fall) - 150)) / 125;
      const aligned = Math.abs(impact - t.x) < t.rx;
      const color = aligned ? "#7bffae" : "#ffe782";
      line(ctx, impact - 12, 438, impact + 12, 438, color, 3);
      line(ctx, impact, 426, impact, 450, color, 3);
      circle(ctx, impact, 438, 9, null, color, 2);
      if (aligned) {
        roundRect(p.x - 42, p.y + 29, 84, 19, 5, "#083531");
        label("BOMB NOW", p.x, p.y + 43, 12, color, "center");
      }
    }
    if (t.lock) {
      ctx.save();
      ctx.setLineDash([10, 6]);
      line(ctx, t.x, t.y - 13, t.lock.x, t.lock.y, "#ff523b", 3);
      ctx.restore();
      circle(ctx, t.lock.x, t.lock.y, 18 + 20 * t.timer, null, "#ff663b", 3);
      label("DODGE", t.lock.x, t.lock.y - 32, 13, "#ffead0", "center");
    }
  }
}
function drawEncounterHud() {
  if (game.boss || game.approach || game.mode === "ready") return;
  const team = game.escort;
  const ace = game.enemies.find((e) => e.ace && !e.dead && !e.retreat);
  const tank = game.tanks.find((t) => t.heavy && !t.dead && !t.retreat);
  if (game.sectorClear > 0) {
    roundRect(281, 85, 338, 65, 8, "#042636ee", "#73efc2");
    label("SECTOR " + game.wave / 3 + " SECURED", 450, 112, 20, "#88ffda", "center");
    label(
      "+30 fuel · Next sector in " + Math.ceil(game.sectorClear) + "s",
      450,
      135,
      14,
      "white",
      "center",
    );
  } else if (ace || team?.state === "moving" || tank) {
    const leader = ace || tank;
    const escort = team?.state === "moving";
    roundRect(250, 10, 400, escort ? 64 : 43, 8, "#102237ed", "#e8b365");
    label(
      leader ? (ace ? "RAPTOR  /  Air ace" : "BASTION  /  Heavy armor") : "Bastion destroyed",
      266,
      30,
      14,
      "#ffcc88",
    );
    label(Math.max(0, Math.ceil(game.waveTimer - 1.7)) + "s", 632, 30, 14, "white", "right");
    if (leader) {
      rect(ctx, 266, 37, 366, 5, "#604148");
      rect(ctx, 266, 37, (366 * leader.hp) / leader.max, 5, "#ff7756");
    }
    if (escort) {
      const progress = Math.floor(
        (100 * (team.x - crossing.start)) / (crossing.exit - crossing.start),
      );
      label("ECHO  " + team.strength + "/3  ·  " + progress + "%", 266, 62, 14, "#8fffe4");
      label(
        team.cover
          ? "In cover"
          : team.mortar <= 1.5
            ? "TAKE COVER  •  C"
            : tank
              ? "Bomb tank · Cover on red"
              : "Route clear",
        632,
        62,
        14,
        team.mortar <= 1.5 ? "#ffad74" : "white",
        "right",
      );
    }
  }
}
