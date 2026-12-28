// Each sector has three beats. The air duel sets up an escort, then a boss.
const crossing = { start: 105, exit: 585, descent: 2.4 };
function deployAce() {
  const ace = makeEnemy("fighter", W + 28, 175);
  const hp = 9 + Math.min(7, Math.floor(game.wave / 3) * 2);
  Object.assign(ace, {
    ace: true,
    name: "Raptor",
    color: "#ff364b",
    max: hp,
    hp,
    rx: 39,
    ry: 20,
    speed: 225,
    interval: 1.85,
    station: 699,
  });
  game.enemies.push(ace);
  notify("Hunt Raptor before it escapes · Win extra armor", 4);
}
function deployArmor() {
  game.waveTimer = Math.max(20, game.waveTimer);
  const tank = makeTank(W + 50);
  const hp = 18 + Math.min(12, Math.floor(game.wave / 3) * 3);
  Object.assign(tank, { heavy: true, hp, max: hp, y: 437, rx: 46, ry: 26, timer: 2.7, lock: null });
  game.tanks.push(tank);
  // One unarmed repair craft forces a choice between air and ground targets.
  const mechanic = makeEnemy("drone", W + 100, 255);
  Object.assign(mechanic, { repair: true, max: 3, hp: 3, station: 735, speed: 145, service: 4 });
  game.enemies.push(mechanic);
  game.escort = {
    state: "moving",
    x: crossing.start,
    age: 0,
    strength: 3,
    cover: 0,
    cooldown: 0,
    mortar: 4.7,
  };
  dropSquad();
  notify("Escort Echo · Bomb Bastion or order cover on red", 4);
}
function squadCover() {
  const s = game.escort;
  if (
    game.mode !== "playing" ||
    s?.state !== "moving" ||
    !Number.isFinite(s.mortar) ||
    s.age < crossing.descent ||
    s.cooldown > 0
  )
    return false;
  s.cover = 1.65;
  s.cooldown = 2.7;
  tone(400);
  return true;
}
function resolveEscort(success) {
  const s = game.escort;
  if (s?.state !== "moving") return;
  s.state = success ? "safe" : "lost";
  game.troops = [];
  if (success) {
    game.tally.escorts++;
    game.points += 1200 + 100 * s.strength;
    game.shield = Math.max(game.shield, 2);
    game.player.fuel = Math.min(100, game.player.fuel + 25);
    notify("Echo extracted · Shield and fuel secured", 4);
    tone(920);
  } else {
    notify("Echo lost · Extra enemy escort at the boss", 4);
    tone(125);
  }
}
function updateEscort(dt) {
  const s = game.escort;
  if (s?.state !== "moving") return;
  s.age += dt;
  s.cover = Math.max(0, s.cover - dt);
  s.cooldown = Math.max(0, s.cooldown - dt);

  const heavy = game.tanks.find((t) => t.heavy && !t.dead);
  if (heavy) {
    const before = s.mortar;
    s.mortar -= dt;
    if (before > 1.5 && s.mortar <= 1.5) tone(240);
    if (s.mortar <= 0) {
      burst(s.x, 438, "#ff8f39", 12);
      if (!s.cover) {
        s.strength--;
        game.troops.pop();
        if (!s.strength) {
          resolveEscort(false);
          return;
        }
      } else game.points += 100;
      s.mortar = 3.15;
      s.cover = 0;
    }
  } else s.mortar = Infinity;
  if (s.age >= crossing.descent && !s.cover) s.x += 55 * dt;
  if (s.x >= crossing.exit) resolveEscort(true);
}
function updateBastion(t, dt) {
  t.x = Math.max(756, t.x - 145 * dt);
  t.timer -= dt;
  // The final second shows the exact line of fire. Moving after lock avoids the salvo.
  if (!t.lock && t.timer <= 1) t.lock = { x: game.player.x, y: game.player.y };
  const at = t.lock || game.player;
  const from = { x: t.x, y: t.y - 13 };
  t.turret = Math.atan2(at.y - from.y, at.x - from.x);
  if (t.timer > 0) return;
  for (const angle of [-0.13, 0, 0.13])
    aimedShot(from, at, 330, "hostile", { kind: "shell", radius: 6, damage: 24 }, angle);
  t.lock = null;
  t.timer = t.hp <= t.max / 2 ? 2.35 : 3.15;
  tone(145);
}
function movePatrol(e, dt) {
  if (e.retreat) {
    e.x += 290 * dt;
    if (e.x > W + 70) e.dead = true;
    return;
  }
  if (e.station === undefined || e.x > e.station + 55) {
    const hover = e.type === "rotor" && e.x < 690 && e.age < 5.5;
    e.x -= (hover ? 12 : e.speed) * dt;
    if (e.type === "delta") e.x -= Math.max(0, Math.sin(e.age * 3)) * 95 * dt;
    if (!e.repair && (e.type === "drone" || e.type === "interceptor")) {
      const step = (e.type === "drone" ? 95 : 55) * dt;
      e.baseY += clamp(game.player.y - e.baseY, -step, step);
    }
  } else {
    const lane = e.station + 48 * Math.sin(e.age * 1.8 + e.phaseOffset);
    e.x += clamp(lane - e.x, -130 * dt, 130 * dt);
    if (!e.repair && (e.ace || e.type === "interceptor" || e.type === "drone"))
      e.baseY += clamp(game.player.y - e.baseY, -70 * dt, 70 * dt);
  }
  const amp = e.ace ? 58 : e.type === "scout" ? 43 : e.type === "bomber" ? 12 : 24;
  e.y = clamp(
    e.baseY + Math.sin(e.age * (e.type === "scout" ? 2.9 : 1.6) + e.phaseOffset) * amp,
    60,
    354,
  );
}
function enemyBackup(types) {
  types.forEach((type, i) => {
    const e = makeEnemy(type, W + 45 + i * 70, i % 2 ? 300 : 105);
    e.station = type === "drone" ? 420 : 505 + i * 85;
    e.escort = true;
    game.enemies.push(e);
  });
}
function withdrawPatrol() {
  for (const e of game.enemies) e.retreat = true;
  for (const t of game.tanks) t.retreat = true;
}

function repairArmor(drone, dt) {
  const tank = game.tanks.find((t) => t.heavy && !t.dead && !t.retreat);
  if (!tank) {
    drone.retreat = true;
    return;
  }
  drone.service -= dt;
  if (drone.service <= 0) {
    tank.hp = Math.min(tank.max, tank.hp + 2);
    drone.service = 4;
  }
}
