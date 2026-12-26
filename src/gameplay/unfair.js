// Opt-in advantages retain the original powers, integrated without wrapping update/damage.
let unfairOn = false;
function toggleUnfair() {
  unfairOn = !unfairOn;
  if (unfairOn) game.assisted = true;
  if (!unfairOn) {
    game.powers.hole = null;
    game.powers.freeze = 0;
    input.turbo = false;
  }
  notify(unfairOn ? "Unfair mode active — infinite fuel & protection" : "Unfair mode disabled");
}
function fireHole() {
  if (!unfairOn || game.mode !== "playing") return false;
  game.powers.hole = { x: Math.min(W - 45, game.player.x + 150), y: game.player.y, life: 5 };
  tone(110);
  return true;
}
function freezeBoss() {
  if (!unfairOn || game.mode !== "playing" || !game.boss) return false;
  game.powers.freeze = 8;
  notify("Boss frozen — attack now");
  tone(330);
  return true;
}
function updatePowers(dt) {
  if (!unfairOn) return;
  const p = game.player;
  p.fuel = 100;
  p.health = Math.min(100, p.health + 8 * dt);
  game.powers.freeze = Math.max(0, game.powers.freeze - dt);
  const hole = game.powers.hole;
  if (!hole) return;
  hole.life -= dt;
  for (const e of [...game.enemies, ...game.tanks]) {
    if (e.dead) continue;
    const d = dist(e, hole);
    if (d < 170 && d > 1) {
      e.x += ((hole.x - e.x) / d) * 180 * dt;
      // Armor stays on the ground rather than levitating.
      if (e.type) e.y += ((hole.y - e.y) / d) * 180 * dt;
    }
    if (d < 25) hitEnemy(e, e.hp);
  }
  for (const s of game.projectiles) if (s.team === "hostile" && dist(s, hole) < 100) s.dead = true;
  if (game.boss && dist(game.boss, hole) < 150) hitEnemy(game.boss, 4 * dt);
  if (hole.life <= 0) game.powers.hole = null;
}
