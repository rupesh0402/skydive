// Air and ground combat, enemy waves, phase-based bosses and friendly support.
const AIR_TYPES = {
  drone: { name: "Wasp", hp: 1, speed: 248, rx: 16, ry: 10, color: "#ff603c", interval: 2 },
  rotor: { name: "Hornet", hp: 4, speed: 88, rx: 30, ry: 17, color: "#b3cc53", interval: 3.3 },
  delta: { name: "Specter", hp: 3, speed: 190, rx: 30, ry: 15, color: "#9d85ff", interval: 2.7 },
  scout: { name: "Scout", hp: 1, speed: 230, rx: 22, ry: 12, color: "#d8a164", interval: 3.0 },
  fighter: { name: "Fighter", hp: 2, speed: 173, rx: 29, ry: 16, color: "#c35b51", interval: 2.4 },
  bomber: { name: "Bomber", hp: 4, speed: 105, rx: 39, ry: 21, color: "#9a7977", interval: 2.8 },
  interceptor: {
    name: "Interceptor",
    hp: 2,
    speed: 205,
    rx: 29,
    ry: 15,
    color: "#aa79ca",
    interval: 2.0,
  },
  gunship: { name: "Gunship", hp: 5, speed: 97, rx: 40, ry: 23, color: "#8195a4", interval: 2.3 },
};
const BOSS_TYPES = [
  { type: "citadel", name: "Iron Citadel", color: "#a76e55", rx: 65, ry: 35, hp: 28 },
  { type: "talon", name: "Crimson Talon", color: "#a64a70", rx: 58, ry: 31, hp: 31 },
  { type: "hydra", name: "Storm Hydra", color: "#557d92", rx: 67, ry: 36, hp: 34 },
  { type: "rotor", name: "Black Kestrel", color: "#759257", rx: 63, ry: 32, hp: 32 },
  { type: "ship", name: "Dreadnought", color: "#577598", rx: 88, ry: 31, hp: 43 },
];
const PHASE_NAMES = ["Recon barrage", "Weapons unleashed", "Last stand"];

function makeEnemy(type, x = W + 40, y = random(85, 315)) {
  const stats = AIR_TYPES[type];
  return {
    ...stats,
    type,
    x,
    y,
    baseY: y,
    age: 0,
    max: stats.hp,
    phaseOffset: random(0, Math.PI * 2),
    timer: random(0.8, 2.1),
    dead: false,
  };
}
function makeTank(x = W + 45, friendly = false) {
  return {
    x,
    y: GROUND - 14,
    rx: 23,
    ry: 13,
    hp: friendly ? 6 : 4,
    max: friendly ? 6 : 4,
    friendly,
    timer: friendly ? 0.5 : random(1.2, 2.4),
    life: friendly ? 10 : Infinity,
    turret: friendly ? -0.35 : -2.6,
    dead: false,
  };
}
function makeBoss(index, wave = game.wave) {
  const spec = BOSS_TYPES[index % BOSS_TYPES.length];
  const max = spec.hp * 1.35 + Math.max(0, wave - 3) * 2;
  return {
    ...spec,
    x: W + 95,
    y: spec.type === "ship" ? 428 : 170,
    hp: Math.ceil(max),
    max: Math.ceil(max),
    phase: 1,
    age: 0,
    timer: 1.6,
    flash: 0,
    dead: false,
  };
}
function updateWaves(dt) {
  if (game.boss) return;
  game.waveTimer -= dt;
  if (game.wave > 0 && game.wave < 3 && game.waveTimer <= 1.7 && !game.approach) {
    withdrawPatrol();
    if (game.wave === 2) resolveEscort(false);
  }
  if (game.waveTimer > 0) return;
  if (game.sea || game.wave === 2) {
    approachBoss(dt);
    if (game.approach.time > 0) return;
    game.approach = null;
    game.wave = 3;
    game.boss = makeBoss(mission().bosses[game.tally.bosses], 3 + game.stage);
    enemyBackup(game.escort?.state === "lost" ? ["interceptor", "rotor"] : ["interceptor"]);

    notify(
      {
        rotor: "Echo · Fire when the chopper hovers!",
        ship: "Vikrant · Bomb the deck or strafe low!",
        talon: "Atlas · Watch for a high-speed pass!",
        citadel: "Atlas · Dodge the spread. Hit the flight deck!",
        hydra: "Echo · Slip between the twin volleys!",
      }[game.boss.type],
      4,
    );
    tone(180);
    return;
  }
  game.wave++;
  game.waveTimer = (11 + random(0, 2)) * game.level.interval;
  game.escort = null;
  const duel = game.wave === 1;
  if (duel) deployAce();
  else deployArmor();
  const roster = [];
  const count = 2 + Math.min(2, Math.floor(game.stage / 2));
  for (let i = 0; i < count; i++) {
    // Draw without replacement to mix silhouettes within each wave.
    if (!roster.length) roster.push(...Object.keys(AIR_TYPES));
    const [type] = roster.splice(Math.floor(random(0, roster.length)), 1);
    const e = makeEnemy(type, W + 90 + i * 112, random(75, 320));
    e.station = [498, 603, 790, 430][i];
    game.enemies.push(e);
  }
  if (duel) game.tanks.push(makeTank(W + 250));
}
function projectile(x, y, vx, vy, team, options = {}) {
  const shot = {
    x,
    y,
    vx,
    vy,
    team,
    damage: 1,
    radius: 3,
    life: 4.5,
    kind: "round",
    dead: false,
    ...options,
  };
  game.projectiles.push(shot);
  return shot;
}
function aimedShot(origin, target, speed, team, options = {}, offset = 0) {
  const a = Math.atan2(target.y - origin.y, target.x - origin.x) + offset;
  return projectile(origin.x, origin.y, Math.cos(a) * speed, Math.sin(a) * speed, team, options);
}
function firePlayer() {
  const p = game.player;
  if (game.mode !== "playing" || p.cooldown > 0) return false;
  // All manually marked or automatically detected muzzles are kept.
  const laser = game.plane.laser && !usingSketch();
  const weapon = laser ? { kind: "laser", damage: 3, radius: 4 } : { kind: "tracer" };
  const speed = laser ? 1050 : 520;
  const points = getFiringPoints();
  const angle = p.bank;
  for (const point of points) {
    const x = point.x * Math.cos(angle) - point.y * Math.sin(angle);
    const y = point.x * Math.sin(angle) + point.y * Math.cos(angle);
    projectile(p.x + x * jetScale(), p.y + y * jetScale(), speed, 0, "friendly", weapon);
  }
  if ((unfairOn || game.rapid > 0) && !usingSketch()) {
    for (const offset of [-11, 11])
      projectile(p.x + 29 * jetScale(), p.y + offset * jetScale(), speed, 0, "friendly", weapon);
  }
  p.cooldown = unfairOn || game.rapid > 0 ? 0.12 : game.plane.gun;
  playEffect(laser ? "laser" : "cannon");
  return true;
}
function dropBomb() {
  const p = game.player;
  if (game.mode !== "playing" || p.bombCooldown > 0 || p.dock) return false;
  projectile(p.x + 10, p.y + 12, 85, 150, "friendly", {
    kind: "bomb",
    radius: 5,
    damage: 5,
    life: 3.5,
  });
  p.bombCooldown = unfairOn ? 0.4 : game.plane.bomb * (1 - game.perks.arsenal);
  tone(260);
  return true;
}
function updateCombat(dt) {
  if (input.fire) firePlayer();
  const p = game.player;
  for (const e of game.enemies) {
    if (e.dead) continue;
    e.age += dt;
    if (e.delivery !== undefined && !e.retreat) {
      updateTransport(e, dt);
      continue;
    }
    movePatrol(e, dt);
    if (e.retreat) continue;
    if (e.repair) {
      repairArmor(e, dt);
      continue;
    }
    e.timer -= dt;
    if (e.x < W - 10 && e.x > 15 && e.timer <= 0) {
      e.timer = e.interval + random(-0.4, 0.6);
      if (e.type !== "scout" || game.wave > 2 || e.station !== undefined) {
        const origin = { x: e.x - e.rx, y: e.y };
        if (e.type === "bomber") {
          projectile(origin.x, origin.y + 5, -125, 165, "hostile", {
            kind: "shell",
            damage: 17,
            radius: 5,
            life: 3,
          });
        } else {
          const spread = e.ace
            ? [-0.1, 0, 0.1]
            : e.type === "rotor"
              ? [-0.23, 0, 0.23]
              : e.type === "gunship"
                ? [-0.15, 0.15]
                : [0];
          for (const a of spread)
            aimedShot(
              origin,
              p,
              e.ace || e.type === "interceptor" ? 260 : 205,
              "hostile",
              { damage: 11 },
              a,
            );
        }
      }
    }
    if (dist(e, p) < e.rx + 12 && Math.abs(e.y - p.y) < e.ry + 9) {
      damage(25, "Aircraft collision");
      if (!e.ace) {
        e.dead = true;
        burst(e.x, e.y, "#dd9f6e", 10);
      }
    }
  }
  for (const t of game.tanks) {
    if (t.dead) continue;
    if (t.retreat) {
      t.lock = null;
      t.x += 220 * dt;
      if (t.x > W + 55) t.dead = true;
      continue;
    }
    if (t.heavy) {
      updateBastion(t, dt);
      continue;
    }
    t.x -= (SPEED - 13) * dt;
    t.turret = Math.atan2(p.y - t.y, p.x - t.x);
    t.timer -= dt;
    if (t.x < W - 12 && t.x > 0 && t.timer <= 0) {
      t.timer = Math.max(1.55, 3.1 - game.wave * 0.08) + random(0, 0.6);
      const origin = { x: t.x + Math.cos(t.turret) * 24, y: t.y - 7 + Math.sin(t.turret) * 24 };
      aimedShot(origin, p, 215, "hostile", { kind: "shell", damage: 18, radius: 5 });
    }
  }
  if (game.boss) updateBoss(dt);
}
function advanceBossPhase(b) {
  const phase = b.hp <= b.max / 3 ? 3 : b.hp <= (b.max * 2) / 3 ? 2 : 1;
  if (phase > b.phase) {
    const firstCall = b.phase === 1;
    b.phase = phase;
    if (phase === 2) enemyBackup(["drone", "fighter"]);
    b.timer = Math.max(0.55, Math.min(b.timer, 1.0));
    b.flash = 0.8;
    notify(b.name + " — phase " + b.phase + ": " + PHASE_NAMES[phase - 1], 4);
    burst(b.x, b.y, "#ffc47a", 18);
    tone(200 + phase * 75);
    if (firstCall) callRepairCrew();
  }
}
function bossAttack(b) {
  playEffect("salvo");
  const p = game.player,
    phase = b.phase;
  const source = { x: b.x - b.rx + 5, y: b.y };
  const damage = 15 + phase * 2;
  if (b.type === "ship" || b.type === "rotor") {
    for (let i = -phase; i <= phase; i++)
      aimedShot(
        source,
        p,
        b.type === "ship" ? 235 : 205,
        "hostile",
        { damage, radius: 5, kind: "shell" },
        i * 0.17,
      );
  } else if (b.type === "citadel") {
    // Heavy wide barrages grow denser with damage.
    const angles =
      phase === 1 ? [0] : phase === 2 ? [-0.25, 0, 0.25] : [-0.42, -0.21, 0, 0.21, 0.42];
    for (const a of angles)
      aimedShot(source, p, 190 + phase * 30, "hostile", { kind: "shell", damage, radius: 5 }, a);
  } else if (b.type === "talon") {
    // Fast, aimed bursts from wing-mounted cannons.
    for (let i = 0; i < phase + 1; i++) {
      const origin = { x: source.x, y: source.y + (i - phase / 2) * 20 };
      aimedShot(
        origin,
        p,
        260 + phase * 24,
        "hostile",
        { damage, radius: 4 },
        (i - phase / 2) * 0.1,
      );
    }
  } else {
    // Alternating upper/lower emitters and a central phase-three shot.
    for (const y of [-25, 25])
      aimedShot(
        { x: source.x, y: source.y + y },
        p,
        205 + phase * 30,
        "hostile",
        { damage, radius: 5 },
        y * 0.006,
      );
    if (phase >= 2) aimedShot(source, p, 230 + phase * 25, "hostile", { damage, radius: 5 });
    if (phase === 3)
      for (const a of [-0.48, 0.48]) aimedShot(source, p, 230, "hostile", { damage, radius: 4 }, a);
  }
}
function updateBoss(dt) {
  const b = game.boss;
  advanceBossPhase(b);
  b.flash = Math.max(0, b.flash - dt);
  // Freeze truly stops motion and attacks; health and phase transitions remain live.
  if (game.powers.freeze > 0 && b.x <= W - b.rx) return;
  b.age += dt;
  const dash = b.type === "talon" ? 230 * Math.max(0, Math.sin(b.age * 2)) ** 4 : 0;
  b.x = Math.max(W - 155, W + 95 - b.age * (b.type === "talon" ? 230 : 88)) - dash;
  const phase = b.phase,
    frequency = b.type === "talon" ? 1.6 : b.type === "hydra" ? 1.15 : 0.9;
  if (b.type === "ship") {
    b.y = 428 + 2 * Math.sin(b.age * 3);
    b.x -= 60 * (1 - Math.cos(b.age * 0.65));
  } else if (b.type === "rotor") b.y = 190 + 95 * Math.tanh(3 * Math.sin(b.age * 1.2));
  else b.y = clamp(195 + Math.sin(b.age * (frequency + phase * 0.26)) * (61 + phase * 22), 65, 355);
  b.timer -= dt;
  if (b.x < W - 55 && b.timer <= 0) {
    b.timer = Math.max(0.58, (b.type === "citadel" ? 1.9 : 1.6) - phase * 0.29);
    bossAttack(b);
  }
  if (Math.abs(b.x - game.player.x) < b.rx + 18 && Math.abs(b.y - game.player.y) < b.ry + 12)
    damage(35, "Boss collision");
}
function hitEnemy(target, amount) {
  if (!target || target.dead) return;
  target.hp -= amount;
  if (target.hp <= 0) {
    target.dead = true;
    const boss = target === game.boss;
    burst(target.x, target.y, boss ? "#ffbf65" : "#e9965f", boss ? 38 : 16);
    game.tally[boss ? "bosses" : target.type ? "jets" : "tanks"]++;
    awardKill(boss ? 2000 : target.ace || target.heavy ? 600 : target.type ? 100 : 175);
    if (target.delivery !== undefined && !target.retreat) notify("Echo · Repair crew intercepted!");
    if (target.ace || target.heavy) {
      game.tally.commanders++;
      if (target.ace) game.shield++;
      notify(target.ace ? "Raptor down · +1 shield" : "Bastion down · Route clear");
    }
    if (boss) {
      playEffect("bomb");
      const name = target.name;
      game.boss = null;
      withdrawPatrol();
      game.powers.freeze = 0;
      game.waveTimer = 4;
      game.sectorClear = 4;
      // Clear lingering hostile rounds during the short victory break.
      for (const shot of game.projectiles) if (shot.team === "hostile") shot.dead = true;
      game.player.fuel = Math.min(100, game.player.fuel + 30);
      const relic = recoverRelic(target);
      if (game.tally.bosses >= mission().bosses.length) {
        beginFlyout();
        return;
      }
      bankRewards();
      saveCareer();
      notify(
        (relic ? "Artifact · " + relic : name + " defeated") + " · +" + game.payment + " CR",
        4,
      );
      tone(880);
    }
  } else if (target.ace && !target.called && !target.retreat && target.hp <= target.max / 2) {
    target.called = true;
    enemyBackup(["drone"]);
    notify("Raptor called a pursuit drone", 2);
  } else if (target === game.boss) {
    advanceBossPhase(target);
  }
}
function overlaps(shot, target) {
  return (
    Math.abs(shot.x - target.x) <= target.rx + shot.radius &&
    Math.abs(shot.y - target.y) <= target.ry + shot.radius
  );
}
function bombBlast(shot) {
  playEffect("bomb");
  if (
    game.boss?.type === "ship" &&
    Math.abs(shot.x - game.boss.x) < game.boss.rx + 24 &&
    Math.abs(shot.y - game.boss.y) < 65
  )
    hitEnemy(game.boss, shot.damage);
  burst(shot.x, shot.y, "#f4a85b", 22);
  for (const target of game.tanks)
    if (!target.dead && dist(shot, target) < 64) hitEnemy(target, shot.damage);
  for (const target of game.enemies)
    if (!target.dead && dist(shot, target) < 37) hitEnemy(target, 2);
}
function updateProjectiles(dt) {
  for (const s of game.projectiles) {
    if (game.mode !== "playing") break;
    if (s.dead) continue;
    if (s.guided && game.boss) {
      const angle = Math.atan2(game.boss.y - s.y, game.boss.x - s.x);
      s.vx = 530 * Math.cos(angle);
      s.vy = 530 * Math.sin(angle);
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.kind === "bomb") {
      s.vy += 125 * dt;
      if (s.y >= GROUND - 12 || game.tanks.some((t) => !t.dead && overlaps(s, t))) {
        bombBlast(s);
        s.dead = true;
      }
    } else if (s.team === "friendly") {
      const target = [...game.enemies, ...game.tanks, ...(game.boss ? [game.boss] : [])].find(
        (t) => !t.dead && overlaps(s, t),
      );
      if (target) {
        s.dead = true;
        hitEnemy(target, s.damage);
        if (!target.dead) burst(s.x, s.y, "#ebd69a", 3);
      }
    } else if (
      Math.abs(s.x - game.player.x) < 22 + s.radius &&
      Math.abs(s.y - game.player.y) < 10 + s.radius
    ) {
      s.dead = true;
      damage(s.damage, s.kind === "shell" ? "Heavy enemy fire" : "Hostile fire");
    } else {
      const friendly = game.support.friendlyTanks.find((t) => !t.dead && overlaps(s, t));
      if (friendly) {
        s.dead = true;
        friendly.hp -= 1;
        if (friendly.hp <= 0) {
          friendly.dead = true;
          burst(friendly.x, friendly.y);
        }
      }
    }
    if (s.life <= 0 || s.x < -80 || s.x > W + 100 || s.y < -80 || s.y > H + 50) s.dead = true;
  }
}
function cleanCombat() {
  game.enemies = game.enemies.filter((e) => !e.dead && e.x > -85);
  game.tanks = game.tanks.filter((t) => !t.dead && t.x > -65);
  game.projectiles = game.projectiles.filter((s) => !s.dead);
  game.support.friendlyTanks = game.support.friendlyTanks.filter((t) => !t.dead && t.life > 0);
  game.support.wingmen = game.support.wingmen.filter((w) => w.life > 0);
}
function callTank() {
  if (game.mode !== "playing" || game.sea || game.support.tankCooldown > 0) return false;
  const t = makeTank(Math.max(35, game.player.x - 130), true);
  game.support.friendlyTanks.push(t);
  game.support.tankCooldown = 23 * (1 - game.perks.tower);
  game.support.dispatch = 5;
  notify("Friendly armor deployed — suppressing ground threats");
  tone(340);
  return true;
}
function callWingman() {
  if (game.mode !== "playing" || game.support.wingCooldown > 0) return false;
  game.support.wingmen.push({ x: -45, y: game.player.y - 48, life: 9, timer: 0.4 });
  game.support.wingCooldown = 24 * (1 - game.perks.tower);
  game.support.dispatch = 5;
  notify("Wingman inbound — escort active");
  tone(440);
  return true;
}
function nearest(origin, units, range = Infinity) {
  let target = null,
    best = range;
  for (const unit of units) {
    if (unit.retreat || unit.dead || unit.x < -15 || unit.x > W + 10) continue;
    const d = dist(origin, unit);
    if (d < best) {
      best = d;
      target = unit;
    }
  }
  return target;
}
function callStrike() {
  const s = game.support;
  if (game.mode !== "playing" || s.strikeCooldown > 0) return false;
  const target = nearest(game.player, game.tanks);
  if (!target) {
    notify("Airstrike ready · waiting for ground armor");
    return false;
  }
  // Lead moving armor by the time it takes a bomb to reach the deck.
  const x = target.heavy ? Math.max(756, target.x - 116) : Math.max(20, target.x - 85);
  for (const offset of [-96, 0, 96]) {
    projectile(x + offset, 0, 0, 500, "friendly", { kind: "bomb", radius: 6, damage: 6 });
  }
  s.strikeCooldown = 18 * (1 - game.perks.tower);
  game.support.dispatch = 5;
  notify("Airstrike inbound");
  tone(320);
  return true;
}
function updateSupport(dt) {
  const s = game.support,
    p = game.player;
  s.strikeCooldown = Math.max(0, s.strikeCooldown - dt);
  s.tankCooldown = Math.max(0, s.tankCooldown - dt);
  s.wingCooldown = Math.max(0, s.wingCooldown - dt);
  const air = [...game.enemies, ...(game.boss ? [game.boss] : [])];
  // Dispatch one automatic response at a time. Keep airstrikes for heavy armor.
  s.dispatch = Math.max(0, s.dispatch - dt);
  if (
    autoSupport &&
    !game.sectorClear &&
    !s.dispatch &&
    !s.wingmen.length &&
    !s.friendlyTanks.length &&
    !game.approach
  ) {
    const armor = nearest(p, game.tanks);
    if (armor?.heavy && !s.strikeCooldown) callStrike();
    else if (!game.troops.length && !s.wingCooldown && nearest(p, air)) callWingman();
    else if (!game.troops.length && armor && !s.tankCooldown) callTank();
  }
  for (const t of s.friendlyTanks) {
    if (t.dead) continue;
    t.life -= dt;
    t.x += clamp(p.x - 90 - t.x, -105 * dt, 105 * dt);
    t.x = clamp(t.x, 25, W - 25);
    const target = nearest(t, game.tanks, 610) || nearest(t, air, 490);
    t.timer -= dt;
    if (target) {
      t.turret = Math.atan2(target.y - (t.y - 8), target.x - t.x);
      if (t.timer <= 0) {
        t.timer = 0.8;
        aimedShot(
          { x: t.x + Math.cos(t.turret) * 24, y: t.y - 8 + Math.sin(t.turret) * 24 },
          target,
          375,
          "friendly",
          { kind: "support", damage: 2, radius: 4 },
        );
      }
    }
  }
  for (const wing of s.wingmen) {
    wing.life -= dt;
    const tx = clamp(p.x - 58, 28, W - 28),
      ty = clamp(p.y - 46, 32, 360);
    wing.x += clamp(tx - wing.x, -310 * dt, 310 * dt);
    wing.y += clamp(ty - wing.y, -230 * dt, 230 * dt);
    wing.timer -= dt;
    const target = nearest(wing, air, 650) || nearest(wing, game.tanks, 450);
    if (target && wing.timer <= 0) {
      wing.timer = 0.55;
      aimedShot({ x: wing.x + 18, y: wing.y }, target, 430, "friendly", {
        kind: "support",
        damage: 1,
      });
    }
  }
}
