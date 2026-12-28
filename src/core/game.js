// Shared model and simulation coordinator. Scripts use classic loading so the
// game can run straight from plane-game.html without a server or dependencies.
const W = 900,
  H = 500,
  GROUND = 460,
  SPEED = 120;
// Display scale affects muzzle positions, never flight speed or collision tolerance.
function jetScale() {
  return mobileFlight() ? 1.48 : 1.18;
}
const LAND_Y = 403;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const game = {};
const losses = { Easy: 0, Normal: 0, Hard: 0 };
let autoSupport = true;
const input = {
  arrows: new Set(),
  keyboard: false,
  x: 150,
  y: 190,
  fire: false,
  turbo: false,
  active: false,
};

function seededRandom(seed) {
  let n = seed >>> 0;
  const next = () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
  next.state = () => n;
  return next;
}
function random(min = 0, max = 1) {
  return min + game.rng() * (max - min);
}
function choose(items) {
  return items[Math.floor(random(0, items.length))];
}

function reset({ seed = Date.now(), mode = "playing" } = {}) {
  const perks = stationLoadout();
  sortiePaid = 0;
  Object.assign(game, {
    stage: missionIndex,
    sea: false,
    departure: 0,
    perks,
    payment: 0,
    mode,
    assisted: unfairOn,
    awards: [],
    placing: 0,
    plane: fleet[selectedPlane],
    level: difficulties[difficulty],
    reason: "",
    rng: seededRandom(seed),
    clock: 0,
    distance: 0,
    player: {
      x: 150,
      y: 190,
      bank: 0,
      dock: null,
      fuel: 100,
      health: 100,
      immune: 0,
      cooldown: 0,
      bombCooldown: 0,
    },
    buildings: [],
    carriers: [],
    enemies: [],
    tanks: [],
    troops: [],
    projectiles: [],
    boss: null,
    approach: null,
    escort: null,
    sectorClear: 0,
    tally: { jets: 0, tanks: 0, bosses: 0, escorts: 0, commanders: 0 },
    wave: 0,
    waveTimer: 1.6,
    kills: 0,
    points: 0,
    combo: 0,
    comboTime: 0,
    objective: 4,
    pickups: [],
    gate: null,
    gateTimer: 4,
    gates: 0,
    pickupTimer: Math.min(10, dropInterval()) * (1 - perks.radar),
    shield: perks.relic === 0 ? 1 : 0,
    rapid: perks.relic === 1 ? 12 : 0,
    particles: [],
    notice:
      mode === "ready" ? "Ready for deployment." : "Atlas · " + mission().challenge + " for +1,500",
    noticeTime: 4,
    worldTimer: 0.65,
    worldSequence: 0,
    id: 0,
    support: {
      dispatch: 0,
      strikeCooldown: 0,
      tankCooldown: 0,
      wingCooldown: 0,
      friendlyTanks: [],
      wingmen: [],
    },
    rescue: {
      state: "waiting",
      next: 7,
      rescued: 0,
      missed: 0,
      target: null,
      timer: 0,
      progress: 0,
    },
    weather: { kind: "clear", timer: 14, strike: null, nextStrike: 0, sequence: 0 },
    powers: { hole: null, freeze: 0 },
  });
  input.arrows.clear();
  input.keyboard = false;
  input.x = game.player.x;
  input.y = game.player.y;
  input.active = input.fire = input.turbo = false;
  retries = 3;
  checkpoint = null;
  if (mode === "playing") saveCheckpoint();
}
function notify(text, seconds = 3.5) {
  game.notice = text;
  game.noticeTime = seconds;
}
function end(reason) {
  if (game.mode !== "playing") return;
  game.mode = "over";
  game.reason = reason;
  losses[difficulty]++;
  recordProgress(true);
  input.fire = input.turbo = false;
  game.powers.hole = null;
  game.powers.freeze = 0;
}
function togglePause() {
  if (game.mode === "playing") {
    game.mode = "paused";
    input.fire = input.turbo = false;
  } else if (game.mode === "paused") {
    game.mode = "playing";
    input.arrows.clear();
    input.keyboard = false;
    input.x = game.player.x;
    input.y = game.player.y;
    input.active = false;
  }
}
function damage(amount, source = "Hostile fire") {
  const p = game.player;
  if (game.mode !== "playing" || p.immune > 0) return false;
  p.immune = 0.85;
  if (unfairOn || game.shield > 0) {
    if (!unfairOn) game.shield--;
    burst(p.x, p.y, "#95e5ed", 8);
    return false;
  }
  p.health = Math.max(
    0,
    p.health -
      Math.round(
        amount *
          (p.health <= 20 ? 0.45 : 1) *
          game.level.damage *
          game.plane.damage *
          (1 - game.perks.armor),
      ),
  );
  burst(p.x, p.y, "#e78b54", 8);
  if (!p.health) end(source);
  return true;
}
function movePlayer(dt) {
  const p = game.player;
  p.immune = Math.max(0, p.immune - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.bombCooldown = Math.max(0, p.bombCooldown - dt);
  if (unfairOn) p.fuel = 100;

  // A fresh target each step stops flight immediately on key release.
  if (input.keyboard) {
    const held = input.arrows;
    input.x = p.x + W * (held.has("ArrowRight") - held.has("ArrowLeft"));
    input.y = p.y + W * (held.has("ArrowDown") - held.has("ArrowUp"));
  }
  if (p.dock) {
    const deck = game.carriers.find((c) => c.id === p.dock);
    if (!deck || input.y < LAND_Y - 35) {
      p.dock = null;
      p.y = LAND_Y - 17;
    } else {
      const previousX = p.x;
      p.x = clamp(deck.x + p.dockOffset, 30, W - 30);
      p.y = LAND_Y;
      if (deck.x + deck.w < 30 || p.x > deck.x + deck.w - 12 || p.x < deck.x + 12) {
        p.dock = null;
        p.y = LAND_Y - 24;
        input.x = previousX;
        input.y = LAND_Y - 85;
        notify("Carrier departure — airborne");
      } else {
        p.fuel = Math.min(100, p.fuel + 35 * dt);
        p.health = Math.min(100, p.health + 30 * dt * (1 + game.perks.clinic));
        p.bank = lerp(p.bank, 0, Math.min(1, dt * 8));
        return;
      }
    }
  }
  const speed = unfairOn && input.turbo ? 680 : game.plane.speed;
  const dx = input.keyboard ? input.x - p.x : clamp(input.x, 30, W - 30) - p.x;
  const dy = input.keyboard ? input.y - p.y : clamp(input.y, 26, GROUND - 7) - p.y;
  const length = Math.hypot(dx, dy);
  if (length > 0.1) {
    const step = Math.min(length, speed * dt);
    p.x += (dx / length) * step;
    if (p.fuel > 0 || dy > 0) p.y += (dy / length) * step;
  }
  const wind = weatherWind();
  p.x += wind.x * dt;
  p.y += wind.y * dt;
  if (p.fuel <= 0) p.y += 76 * dt;
  p.x = clamp(p.x, 30, W - 30);
  p.y = clamp(p.y, 25, GROUND - 5);
  p.bank = lerp(p.bank, clamp(dy / 180, -0.12, 0.16), Math.min(1, dt * 8));

  const carrier = game.carriers.find((c) => p.x >= c.x + 15 && p.x <= c.x + c.w - 15);
  if (carrier && p.y >= LAND_Y - 6 && input.y >= LAND_Y - 5 && p.y < LAND_Y + 24) {
    p.dock = carrier.id;
    p.dockOffset = p.x - carrier.x;
    p.y = LAND_Y;
    p.bank = 0;
    notify("Landed — refueling & repairing", 2.5);
    tone(660);
  } else if (p.y >= GROUND - 12) {
    if (unfairOn) p.y = GROUND - 30;
    else end("Ground collision");
  }
  // Even the longest opening sector should reach the flagship.
  if (!p.dock && !unfairOn)
    p.fuel = Math.max(
      0,
      p.fuel - (game.boss ? 1.8 : game.sea ? 1 : 2.25) * dt * (1 - game.perks.fuel),
    );
}
function update(dt) {
  if (game.mode === "flyout") return flyout(Math.min(0.2, dt));
  if (game.mode !== "playing" || !Number.isFinite(dt) || dt <= 0) return;
  // Substep even on slower machines; prevents bullets tunneling through units.
  const steps = Math.ceil(Math.min(dt, 0.2) / 0.025);
  const step = Math.min(dt, 0.2) / steps;
  for (let i = 0; i < steps && game.mode === "playing"; i++) {
    game.clock += step;
    game.sectorClear = Math.max(0, game.sectorClear - step);
    game.distance += (SPEED * step) / 10;
    game.noticeTime = Math.max(0, game.noticeTime - step);
    game.comboTime = Math.max(0, game.comboTime - step);
    if (!game.comboTime) game.combo = 0;
    game.rapid = Math.max(0, game.rapid - step);
    updateWeather(step);
    updateWorld(step);
    movePlayer(step);
    if (game.mode !== "playing") break;
    collideWorld();
    if (game.mode !== "playing") break;
    updateWaves(step);
    if (game.mode !== "playing") break;
    updateCombat(step);
    if (game.mode !== "playing") break;
    updateSupport(step);
    updateEscort(step);
    updateSquad(step);
    updatePowers(step);
    if (game.mode !== "playing") break;
    updateProjectiles(step);
    if (game.mode !== "playing") break;
    updatePickups(step);
    updateGates(step);
    updateRescue(step);
    updateEffects(step);
    cleanCombat();
  }
}
