// Objectives, pickups, rescue, weather, score and short arcade effects.
function awardKill(base = 100) {
  game.kills++;
  game.combo++;
  game.comboTime = 4;
  game.points += base * game.combo;
  if (game.kills >= game.objective) {
    game.points += 500;
    game.objective += 5;
    notify("Combat objective complete · +500", 2.8);
    tone(660);
  }
}
// Extra supplies arrive faster after losses, especially on Hard.
function dropInterval() {
  const reduction = { Easy: 1, Normal: 1.5, Hard: 2 };
  return Math.max(4, 12 - losses[difficulty] * reduction[difficulty]);
}
function updatePickups(dt) {
  game.pickupTimer -= dt;
  if (game.pickupTimer <= 0) {
    game.pickupTimer = dropInterval();
    game.pickups.push({
      x: W + 20,
      y: random(80, 310),
      kind: choose(["shield", "weapon", "fuel", "repair"]),
    });
  }
  for (const pickup of game.pickups) {
    pickup.x -= SPEED * dt;
    if (unfairOn) {
      const d = dist(pickup, game.player);
      if (d < 260 && d > 1) {
        pickup.x += ((game.player.x - pickup.x) / d) * 210 * dt;
        pickup.y += ((game.player.y - pickup.y) / d) * 210 * dt;
      }
    }
    if (dist(pickup, game.player) < 31) {
      if (pickup.kind === "shield") game.shield = Math.max(game.shield, 2);
      if (pickup.kind === "weapon") game.rapid = 10;
      if (pickup.kind === "fuel") game.player.fuel = Math.min(100, game.player.fuel + 33);
      if (pickup.kind === "repair") game.player.health = Math.min(100, game.player.health + 30);
      pickup.dead = true;
      notify(
        {
          shield: "Shield installed",
          weapon: "Rapid fire online",
          fuel: "Fuel collected",
          repair: "Hull repaired",
        }[pickup.kind],
      );
      tone(880);
    }
  }
  game.pickups = game.pickups.filter((p) => !p.dead && p.x > -30);
}
function spawnRescue(x = W + 20, y = random(150, 245)) {
  const r = game.rescue;
  r.state = "search";
  r.timer = 24;
  r.target = { x, y, baseY: y, age: 0 };
  r.progress = 0;
  notify("DISTRESS SIGNAL — fly close to the parachute");
  tone(720);
}
function finishRescue(success) {
  const r = game.rescue;
  if (success) {
    r.rescued++;
    game.points += 1000;
    r.state = "complete";
    notify("Survivor safely delivered · +1000", 4.5);
    tone(900);
  } else {
    r.missed++;
    r.state = "missed";
    notify("Rescue window expired — continue sortie", 3);
  }
  r.target = null;
  r.progress = 0;
  r.next = 12;
  r.timer = 0;
}
function updateRescue(dt) {
  const r = game.rescue,
    p = game.player;
  if (r.state === "waiting" || r.state === "complete" || r.state === "missed") {
    r.next -= dt;
    if (r.next <= 0) spawnRescue();
    return;
  }
  if (r.state === "carrying") {
    // Once aboard a survivor is safe in the plane; no arbitrary deadline.
    if (p.dock) finishRescue(true);
    return;
  }
  const t = r.target;
  r.timer -= dt;
  t.age += dt;
  t.x -= 88 * dt;
  t.y = Math.min(350, t.baseY + Math.sin(t.age * 1.6) * 9 + t.age * 2.7);
  if (dist(t, p) < 47 && !p.dock) {
    r.progress += dt;
    if (r.progress >= 0.55) {
      r.state = "carrying";
      r.progress = 0;
      r.target = null;
      notify("Survivor aboard — land on a carrier", 5);
      tone(780);
    }
  } else r.progress = Math.max(0, r.progress - 1.4 * dt);
  if (r.state === "search" && (r.timer <= 0 || t.x < -40)) finishRescue(false);
}
const WEATHER_ORDER = ["crosswind", "storm", "clear", "fog", "storm", "clear"];
const WEATHER_NAMES = {
  clear: "Clear skies",
  crosswind: "Strong crosswind",
  storm: "Electrical storm",
  fog: "Low visibility",
};
function setWeather(kind, duration) {
  const w = game.weather;
  w.kind = kind;
  w.timer = duration ?? (kind === "clear" ? 14 : 18);
  w.strike = null;
  w.nextStrike = 3;
  const text = {
    clear: "Weather cleared",
    crosswind: "CROSSWIND — compensate for gusts",
    storm: "STORM — avoid marked lightning lanes",
    fog: "FOG — visibility reduced",
  }[kind];
  notify(text, 4);
}
function weatherWind() {
  switch (game.weather.kind) {
    case "crosswind":
      return { x: 42 + Math.sin(game.clock * 2.2) * 65, y: Math.sin(game.clock * 3.1) * 25 };
    case "storm":
      return { x: Math.sin(game.clock * 3.5) * 35, y: Math.cos(game.clock * 1.7) * 18 };
    default:
      return { x: 0, y: 0 };
  }
}
function updateWeather(dt) {
  const w = game.weather;
  w.timer -= dt;
  if (w.timer <= 0) {
    const kind = WEATHER_ORDER[w.sequence++ % WEATHER_ORDER.length];
    setWeather(kind);
  }
  if (w.kind !== "storm") return;
  if (!w.strike) {
    w.nextStrike -= dt;
    if (w.nextStrike <= 0) {
      w.strike = {
        x: clamp(game.player.x + random(-32, 32), 28, W - 28),
        timer: 1.45,
        active: false,
        hit: false,
      };
      tone(110);
    }
    return;
  }
  const s = w.strike;
  s.timer -= dt;
  if (!s.active && s.timer <= 0) {
    s.active = true;
    s.timer = 0.26;
    tone(80);
  }
  if (s.active && !s.hit && Math.abs(game.player.x - s.x) < 27) {
    s.hit = true;
    damage(26, "Lightning strike");
    burst(s.x, game.player.y, "#d1edff", 16);
  }
  if (s.active && s.timer <= 0) {
    w.strike = null;
    w.nextStrike = 3.3;
  }
}
let audio = null;
function unlockAudio() {
  // Sound effects are optional; Safari/unsupported audio must not block play.
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!audio && Audio) audio = new Audio();
    if (audio?.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
function tone(frequency) {
  if (!audio || audio.state !== "running") return;
  try {
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = frequency;
    o.type = "triangle";
    g.gain.setValueAtTime(0.028, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.11);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.11);
  } catch {}
}
function burst(x, y, color = "#f2a85f", count = 12) {
  for (let i = 0; i < count; i++) {
    const a = random(0, Math.PI * 2),
      speed = random(24, 145),
      life = random(0.22, 0.67);
    game.particles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life,
      max: life,
      color,
      size: random(1.5, 4.5),
    });
  }
  if (count >= 10) tone(145);
}
function updateEffects(dt) {
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 40 * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

// Optional precision challenge. The gate stays above the tallest obstacles.
function updateGates(dt) {
  if (!game.gate && !game.boss && !game.approach && (game.gateTimer -= dt) <= 0) {
    game.gate = { x: W + 50, y: 115 + ((game.wave * 53) % 112) };
    game.gateTimer = 15;
  }
  const g = game.gate;
  if (!g) return;
  g.x -= 155 * dt;
  if (dist(g, game.player) < 32) {
    game.points += 350;
    game.gates++;
    game.player.fuel = Math.min(100, game.player.fuel + 15);
    burst(g.x, g.y, "#ffd94a", 20);
    game.gate = null;
    tone(940);
    notify("Precision gate · +350 pts · +15 fuel");
  } else if (g.x < -50) game.gate = null;
}
