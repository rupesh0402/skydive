// Reinforcements run on simulation time so pause and retries preserve deployments.
function deployVikrant() {
  const deck = makeCarrier(W + 24);
  Object.assign(deck, { vikrant: true, w: 314, station: 10, salvo: 1 });
  game.carriers.push(deck);
  notify("INS Vikrant inbound · Land for repairs", 4);
}
function sailCarrier(deck, dt) {
  if (deck.vikrant && deck.station > 0 && deck.x <= 160) {
    deck.station = Math.max(0, deck.station - dt);
    if (game.boss && game.boss.x < W && (deck.salvo -= dt) <= 0) {
      deck.salvo = 2.4;
      const source = { x: deck.x + deck.w - 42, y: 391 };
      aimedShot(source, game.boss, 530, "friendly", {
        kind: "support",
        guided: true,
        damage: 2,
        radius: 5,
      });
      burst(source.x, source.y, "#ffbb50", 5);
    }
  } else deck.x -= SPEED * dt;
}
function dropSquad() {
  for (let i = 0; i < (game.escort ? 3 : 2); i++)
    game.troops.push({
      slot: i,
      x: game.escort ? crossing.start + i * 26 : 315 + i * 106,
      y: -30 - i * 36,
      life: 9,
      timer: 1 + i * 0.35,
      phase: i * Math.PI,
    });
  notify("Allied paratroopers · Cover fire for 9s");
}
function updateSquad(dt) {
  for (const soldier of game.troops) {
    const s = game.escort;
    if (s?.state === "moving") {
      const progress = Math.min(1, s.age / crossing.descent);
      soldier.x = s.x + (soldier.slot - 1) * 25;
      soldier.y = lerp(-33 - soldier.slot * 38, 431, progress);
      soldier.grounded = progress === 1;
      soldier.life = game.waveTimer - 1.7;
      soldier.timer -= dt;
      if (soldier.grounded && !s.cover && soldier.timer <= 0) {
        const air = nearest(soldier, game.enemies, 550);
        if (air) aimedShot(soldier, air, 390, "friendly", { kind: "support" });
        soldier.timer = 2.7 + soldier.slot * 0.3;
      }
      continue;
    }
    soldier.life -= dt;
    soldier.y += 55 * dt;
    soldier.x += (16 * Math.sin(soldier.life * 2 + soldier.phase) - 18) * dt;
    soldier.timer -= dt;
    if (soldier.timer <= 0 && soldier.y > 10) {
      const target =
        nearest(soldier, game.enemies, 590) ||
        nearest(soldier, game.tanks, 510) ||
        nearest(soldier, [game.boss].filter(Boolean), 680);
      if (target) {
        aimedShot(soldier, target, 445, "friendly", { kind: "support", damage: 1 });
        soldier.timer = 1.65;
      }
    }
  }
  game.troops = game.troops.filter((s) => s.life > 0 && s.y < GROUND - 16);
}
