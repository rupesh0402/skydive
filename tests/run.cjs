const assert = require("node:assert/strict");
const { createHarness } = require("./harness.cjs");
const h = createHarness(),
  { run, tick, elements, window } = h;
let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log("PASS", name);
    passed++;
  } catch (e) {
    console.error("FAIL", name, "\n", e.stack);
    process.exitCode = 1;
  }
}
function reset() {
  run(
    "unfairOn=false;hasSketch=false;firingPoints=[];manualGuns=[];reset({seed:42});game.waveTimer=999;game.worldTimer=999;game.pickupTimer=999;game.rescue.next=999;game.weather.timer=999;renderHUD();",
  );
}
function equal(expr, val) {
  assert.equal(run(expr), val, expr);
}
function ok(expr) {
  assert.ok(run(expr), expr);
}
test("HTML script loading and ready screen", () => {
  equal("game.mode", "ready");
  equal("game.buildings.length", 3);
  assert.match(elements.start.textContent, /Start/);
  run("draw();renderHUD()");
});
test("Launch menu and header respond to a single click before the next frame", () => {
  for (const [hangar, start] of [
    ["ready-hangar", "ready-start"],
    ["hangar-open", "start"],
  ]) {
    const { elements, run } = createHarness();
    assert.equal(elements["ready-menu"].hidden, false);
    elements[hangar].click();
    assert.equal(elements.hangar.open, true);
    elements["hangar-close"].click();
    elements[start].click();
    assert.equal(run("game.mode"), "playing");
    assert.equal(elements["ready-menu"].hidden, true);
    assert.equal(elements["flight-status"].textContent, "IN FLIGHT");
    assert.equal(elements.pause.disabled, false);
  }
});
test("Fullscreen preserves flight and follows browser exit and fallback shortcuts", () => {
  const { elements, document, window, run } = createHarness();
  const classes = new Set();
  elements.app.classList = {
    contains: (name) => classes.has(name),
    add: (name) => classes.add(name),
    remove: (name) => classes.delete(name),
    toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)),
  };
  document.documentElement = {
    requestFullscreen() {
      document.fullscreenElement = this;
      document.emit("fullscreenchange");
    },
  };
  document.exitFullscreen = () => {
    document.fullscreenElement = null;
    document.emit("fullscreenchange");
  };
  elements.start.click();
  elements.fullscreen.click();
  assert.ok(classes.has("fullscreen"));
  assert.equal(elements.fullscreen.textContent, "Exit fullscreen");
  document.exitFullscreen();
  assert.ok(!classes.has("fullscreen"));
  document.fullscreenEnabled = false;
  window.emit("keydown", { code: "KeyM" });
  assert.ok(classes.has("window-fill"));
  window.emit("keydown", { code: "Escape" });
  assert.equal(classes.size, 0);
  assert.equal(run("game.mode"), "playing");
  window.emit("keydown", { code: "KeyP" });
  assert.equal(run("game.mode"), "paused");
});
test("Start, touch scaling, arrow steering, pause and restart", () => {
  elements.start.click();
  equal("game.mode", "playing");
  reset();
  elements.sky.bounds = { left: 10, top: 20, width: 450, height: 250 };
  elements.sky.emit("pointermove", { pointerType: "mouse", clientX: 210, clientY: 120 });
  equal("input.x", 150);
  elements.sky.emit("pointermove", { pointerType: "touch", clientX: 210, clientY: 120 });
  equal("input.x", 400);
  equal("input.y", 200);
  tick(0.5);
  ok("game.player.x>300 && game.player.x<400");
  const x = run("game.player.x"),
    y = run("game.player.y");
  assert.ok(window.emit("keydown", { code: "ArrowLeft" }).prevented);
  window.emit("keydown", { code: "ArrowUp" });
  tick(0.1);
  const dx = x - run("game.player.x"),
    dy = y - run("game.player.y");
  assert.ok(dx > 0 && dy > 0 && Math.abs(Math.hypot(dx, dy) - 34.5) < 0.01);
  window.emit("keyup", { code: "ArrowLeft" });
  window.emit("keyup", { code: "ArrowUp" });
  tick(0.1);
  equal("game.player.x", x - dx);
  equal("game.player.y", y - dy);
  window.emit("keydown", { code: "ArrowDown" });
  window.emit("keydown", { code: "ArrowRight" });
  tick(0.1);
  assert.ok(run("game.player.x") > x - dx && run("game.player.y") > y - dy);
  elements.pause.click();
  equal("game.mode", "paused");
  const distance = run("game.distance");
  tick(0.5);
  equal("game.distance", distance);
  elements.pause.click();
  equal("game.mode", "playing");
  elements.start.click();
  equal("game.distance", 0);
  equal("game.mode", "playing");
});
test("Hangar previews, launch stats, restart and custom sketch retention", () => {
  const { elements, run, window } = createHarness();
  run("hasSketch=true;career.cleared=6");
  assert.ok(run("fleet.length") >= 6);
  for (let i = 0; i < run("fleet.length"); i++) {
    elements["hangar-open"].click();
    if (i) elements["next-jet"].click();
    assert.equal(elements["plane-name"].textContent, run("fleet[" + i + "].name"));
    elements["launch-jet"].click();
    assert.ok(run("game.plane===fleet[" + i + "] && hasSketch && !usingSketch()"));
    window.emit("keydown", { code: "ArrowRight" });
    run("movePlayer(.1);firePlayer();dropBomb();draw()");
    assert.ok(
      run(
        "game.player.cooldown===game.plane.gun && game.player.bombCooldown===game.plane.bomb && Math.abs(game.player.x-150-game.plane.speed*.1)<.001",
      ),
    );
    elements.start.click();
    assert.equal(run("game.plane===fleet[" + i + "]"), true);
  }
  elements["design-open"].click();
  elements.flyDesign.click();
  assert.ok(run("usingSketch() && game.plane===fleet[0]"));
});
test("Difficulty changes incoming damage and wave spacing", () => {
  const { elements, run } = createHarness();
  for (const [level, hull, min, max] of [
    ["Easy", 88, 14, 18],
    ["Normal", 80, 11, 13],
    ["Hard", 72, 8, 10],
  ]) {
    elements["hangar-open"].click();
    elements["level-" + level].click();
    assert.equal(elements["level-" + level].attributes["aria-pressed"], "true");
    elements["launch-jet"].click();
    run("damage(20);game.waveTimer=0;updateWaves(.1)");
    assert.equal(run("game.player.health"), hull);
    const interval = run("game.waveTimer");
    assert.ok(interval >= min && interval <= max);
  }
});
test("Mouse-held fire, Space after HUD button focus, right click strike", () => {
  reset();
  elements.sky.emit("pointerdown", { clientX: 85, clientY: 115 });
  tick(0.1);
  ok("game.projectiles.some(s=>s.team==='friendly'&&s.kind==='tracer')");
  elements.sky.emit("pointerup");
  equal("input.fire", false);
  window.emit("keydown", { code: "Space", target: elements.start });
  equal("input.fire", true);
  window.emit("keyup", { code: "Space" });
  equal("input.fire", false);
  elements.sky.emit("pointerdown", { button: 2, clientX: 85, clientY: 115 });
  ok("game.projectiles.some(s=>s.kind==='bomb')");
});
test("Automatic silhouette tips and manually marked unlimited muzzle offsets", () => {
  reset();
  // Two disconnected right tips in the transparent pixel buffer.
  const pixels = new Uint8ClampedArray(40 * 20 * 4);
  for (const y of [3, 4, 5, 13, 14, 15])
    for (let x = 20; x < 37; x++) pixels[(y * 40 + x) * 4 + 3] = 255;
  run("var fixture = new Uint8ClampedArray(" + JSON.stringify([...pixels]) + ");");
  equal("detectFiringPoints(fixture,40,20).length", 2);
  equal("detectFiringPoints(new Uint8ClampedArray(40*20*4),40,20).length", 0);
  run(
    "hasSketch=true; manualGuns=Array.from({length:12},(_,i)=>({x:300,y:10+i*10}));setFiringPoints();",
  );
  equal("getFiringPoints().length", 12);
  run("firePlayer()");
  equal("game.projectiles.length", 12);
  run("clearDesign()");
  equal("hasSketch", false);
  equal("getFiringPoints().length", 1);
});
test("Real sketch drawing, designer controls and manual marker events (canvas if available)", () => {
  reset();
  elements["design-open"].click();
  equal("game.mode", "paused");
  assert.equal(elements["design-panel"].open, true);
  const c = elements.designCanvas;
  c.emit("pointerdown", { clientX: 50, clientY: 70 });
  c.emit("pointermove", { clientX: 320, clientY: 70 });
  c.emit("pointerup");
  equal("hasSketch", true);
  if (h.native) ok("firingPoints.length>=1");
  elements["mark-guns"].click();
  c.emit("pointerdown", { clientX: 310, clientY: 60 });
  c.emit("pointerdown", { clientX: 310, clientY: 90 });
  equal("manualGuns.length", 2);
  equal("firingPoints.length", 2);
  elements.flyDesign.click();
  equal("game.mode", "playing");
  equal("firingPoints.length", 2);
  equal("hasSketch", true);
  run("draw()");
  elements["design-open"].click();
  elements.skipDesign.click();
  equal("hasSketch", false);
  equal("manualGuns.length", 0);
  equal("game.mode", "playing");
});
test("Seven building styles, stable art, terrain collision and ground crash", () => {
  reset();
  run("game.buildings=BUILDING_TYPES.map((type,i)=>makeBuilding(type,i*160));");
  equal("new Set(game.buildings.map(b=>b.type)).size", 7);
  const before = run("JSON.stringify(game.buildings)");
  run("draw();draw()");
  equal("JSON.stringify(game.buildings)", before);
  run("game.buildings=[makeBuilding('castle',140)];game.player.y=360;input.y=360;collideWorld()");
  equal("game.player.health", 65);
  ok("game.player.y<340");
  run("game.buildings=[];game.player.y=449;input.y=449;movePlayer(.025)");
  equal("game.mode", "over");
  equal("game.reason", "Ground collision");
});
test("Carrier landing, fuel/repair, deck travel, takeoff; no instant fuel refill", () => {
  reset();
  run(
    "game.carriers=[makeCarrier(90)];game.player.x=180;game.player.y=397;input.x=180;input.y=LAND_Y;game.player.fuel=25;game.player.health=45;",
  );
  tick(0.2);
  ok("!!game.player.dock");
  ok("game.player.health>45&&game.player.health<60 && game.player.fuel>25");
  tick(1.5);
  ok("game.player.health>85 && game.player.fuel>75");
  run("input.y=310");
  tick(0.1);
  equal("game.player.dock", null);
  ok("game.player.y<LAND_Y");
});
test("All eight aircraft have distinct stats; waves spawn tanks and rotate boss types", () => {
  reset();
  equal("Object.keys(AIR_TYPES).length", 8);
  run("game.waveTimer=0;updateWaves(.1)");
  equal("game.wave", 1);
  ok("game.enemies.length>=3&&game.tanks.length===1");
  run(
    "game.wave=2;game.waveTimer=0;game.approach={time:.05,arrived:true,carrier:true};updateWaves(.1)",
  );
  equal("game.boss.type", "citadel");
  run(
    "game.boss=null;game.stage=2;game.wave=2;game.waveTimer=0;game.approach={time:.05,arrived:true,carrier:true};updateWaves(.1)",
  );
  equal("game.boss.type", "talon");
  run(
    "game.boss=null;game.stage=3;game.tally.bosses=1;game.wave=2;game.waveTimer=0;game.approach={time:.05,arrived:true,carrier:true};updateWaves(.1)",
  );
  equal("game.boss.type", "hydra");
});
test("Each boss's three phases and actual escalating patterns; kills scored once", () => {
  for (const index of [0, 1, 2]) {
    reset();
    run("game.boss=makeBoss(" + index + ",3);game.boss.x=730;bossAttack(game.boss);");
    const phase1 = run("game.projectiles.length");
    equal("game.boss.phase", 1);
    run("hitEnemy(game.boss,game.boss.max*.4);game.projectiles=[];bossAttack(game.boss)");
    equal("game.boss.phase", 2);
    ok("game.projectiles.length>" + phase1);
    const phase2 = run("game.projectiles.length");
    run("hitEnemy(game.boss,game.boss.max*.35);game.projectiles=[];bossAttack(game.boss)");
    equal("game.boss.phase", 3);
    ok("game.projectiles.length>" + phase2);
    run("var deadBoss=game.boss;hitEnemy(deadBoss,100);hitEnemy(deadBoss,100)");
    equal("game.boss", null);
    equal("game.kills", 1);
    ok("game.points>=2000");
    equal("game.waveTimer", 4);
  }
});
test("Enemy tank fires aimed shell, bomb destroys tank, combo/mission score", () => {
  reset();
  run("game.tanks=[makeTank(250)];game.tanks[0].timer=0;updateCombat(.025)");
  ok("game.projectiles.some(s=>s.team==='hostile'&&s.kind==='shell'&&s.vy<0)");
  run(
    "game.projectiles=[];game.tanks=[makeTank(200)];projectile(200,445,0,0,'friendly',{kind:'bomb',damage:5,radius:5});updateProjectiles(.025)",
  );
  equal("game.kills", 1);
  ok("game.tanks[0].dead");
  run("game.kills=3;game.combo=1;awardKill(100)");
  equal("game.objective", 9);
  ok("game.points>=500");
});
test("Tank and wingman calls, cooldowns, targets and expiry", () => {
  reset();
  run("game.tanks=[makeTank(260)];game.enemies=[makeEnemy('fighter',310,170)];");
  equal("callTank()", true);
  equal("callTank()", false);
  equal("callWingman()", true);
  equal("callWingman()", false);
  run("updateSupport(.7)");
  ok("game.projectiles.filter(s=>s.kind==='support').length>=2");
  run(
    "game.support.friendlyTanks[0].life=.01;game.support.wingmen[0].life=.01;updateSupport(.1);cleanCombat()",
  );
  equal("game.support.friendlyTanks.length", 0);
  equal("game.support.wingmen.length", 0);
  ok("game.support.tankCooldown>0");
});
test("Rescue pickup requires proximity, passenger delivery on carrier, missed rescue", () => {
  reset();
  run("spawnRescue(150,190);");
  tick(0.15);
  equal("game.rescue.state", "search");
  // Follow the drifting target until collection.
  for (let i = 0; i < 25; i++) {
    run(
      "if(game.rescue.target){game.player.x=game.rescue.target.x;game.player.y=game.rescue.target.y;input.x=game.player.x;input.y=game.player.y;}update(.025)",
    );
  }
  equal("game.rescue.state", "carrying");
  run(
    "game.carriers=[makeCarrier(60)];game.player.x=150;game.player.y=LAND_Y;input.x=150;input.y=LAND_Y;movePlayer(.025);updateRescue(.025)",
  );
  equal("game.rescue.state", "complete");
  equal("game.rescue.rescued", 1);
  ok("game.points>=1000");
  run("spawnRescue(-45,200);updateRescue(.1)");
  equal("game.rescue.state", "missed");
  equal("game.rescue.missed", 1);
});
test("Crosswind changes flight; lightning warns, hits once, dodge works; fog transition", () => {
  reset();
  run("setWeather('crosswind',10);game.clock=0;");
  const x = run("game.player.x");
  run("movePlayer(.025)");
  ok("game.player.x>" + x);
  run("setWeather('storm',10);game.weather.nextStrike=0;updateWeather(.025)");
  ok("!!game.weather.strike&&!game.weather.strike.active");
  run("game.weather.strike.x=game.player.x;game.weather.strike.timer=.01;updateWeather(.025)");
  equal("game.player.health", 74);
  ok("game.weather.strike.hit");
  run("game.player.immune=0;updateWeather(.025)");
  equal("game.player.health", 74);
  run("game.weather.strike={x:800,timer:.01,active:false,hit:false};updateWeather(.025)");
  equal("game.player.health", 74);
  run("setWeather('fog',10);draw()");
  equal("game.weather.kind", "fog");
});
test("Pickups: repair, fuel, shield, rapid-fire, damage and reset", () => {
  reset();
  run(
    "game.player.health=35;game.player.fuel=30;game.pickups=['shield','weapon','fuel','repair'].map(kind=>({x:150,y:190,kind}));updatePickups(.01);",
  );
  equal("game.shield", 2);
  equal("game.rapid", 10);
  equal("game.player.health", 65);
  equal("game.player.fuel", 63);
  run("damage(20)");
  equal("game.shield", 1);
  equal("game.player.health", 65);
  run("game.player.immune=0;game.shield=0;damage(20)");
  equal("game.player.health", 45);
  run("reset({seed:2})");
  equal("game.shield", 0);
  equal("game.rapid", 0);
  equal("game.player.health", 100);
});
test("Optional powers: infinite fuel, auto-repair, rapid fire, turbo, magnet, invincibility, freeze, black hole", () => {
  reset();
  equal("unfairOn", false);
  run("toggleUnfair();game.player.health=60;game.player.fuel=12;damage(99);updatePowers(.5)");
  equal("game.player.health", 64);
  equal("game.player.fuel", 100);
  run("firePlayer()");
  equal("game.projectiles.length", 3);
  equal("game.player.cooldown", 0.12);
  run("input.x=800;input.turbo=true;movePlayer(.1)");
  ok("game.player.x>200");
  run(
    "game.pickups=[{x:game.player.x+100,y:game.player.y,kind:'fuel'}];var beforePickup=game.pickups[0].x;updatePickups(.1)",
  );
  ok("game.pickups[0].x < beforePickup-12");
  run(
    "game.boss=makeBoss(0,3);game.boss.x=750;game.boss.timer=0;freezeBoss();var frozen=game.boss.age;game.projectiles=[];updateBoss(.1)",
  );
  equal("game.boss.age", 0);
  equal("game.projectiles.length", 0);
  run(
    "fireHole();game.enemies=[makeEnemy('scout',game.powers.hole.x,game.powers.hole.y)];updatePowers(.025)",
  );
  equal("game.enemies[0].dead", true);
  run("toggleUnfair()");
  equal("game.powers.hole", null);
  equal("game.powers.freeze", 0);
  equal("unfairOn", false);
});
test("Random waves are reproducible by seed and retries increase supplies", () => {
  const { run } = createHarness();
  const order = (seed) =>
    run(
      "reset({seed:" +
        seed +
        "});game.waveTimer=0;updateWaves(.1);game.enemies.map(e=>e.type).join()",
    );
  assert.equal(order(23), order(23));
  assert.notEqual(order(23), order(10000));
  run("difficulty='Hard';reset();end('test');retryFlight()");
  assert.equal(run("dropInterval()"), 10);
  run("end('test');retryFlight();game.pickupTimer=0;updatePickups(.01)");
  assert.equal(run("game.pickupTimer"), 8);
  assert.equal(run("game.pickups.length"), 1);
});
test("Auto dispatches one ally, manual calls wait for input and cooldowns", () => {
  const { run, elements } = createHarness();
  const threats =
    "game.tanks=[makeTank(500)];game.enemies=[makeEnemy('fighter',500,100)];updateSupport(.01)";
  run("reset();" + threats);
  assert.ok(
    run(
      "game.support.wingCooldown===24&&game.support.tankCooldown===0&&game.support.strikeCooldown===0",
    ),
  );
  assert.equal(run("game.projectiles.filter(p=>p.kind==='bomb').length"), 0);
  elements["support-mode"].click();
  run("reset();" + threats + ";renderHUD()");
  assert.equal(run("game.support.wingmen.length+game.projectiles.length"), 0);
  elements["strike-support"].click();
  assert.equal(run("callStrike()"), false);
  run("for(let i=0;i<35;i++){updateCombat(.025);updateProjectiles(.025)}");
  assert.equal(run("game.tally.tanks"), 1);
});
test("Continuous approach, carrier precedes boss, three restores then a new run", () => {
  const { run, tick, elements } = createHarness();
  run(
    "reset({seed:123});game.wave=2;game.points=400;game.waveTimer=0;game.worldTimer=999;game.weather.timer=999",
  );
  tick(1.2);
  assert.ok(run("game.mode==='playing'&&game.sea&&!callTank()"));
  tick(3.1);
  assert.ok(run("game.carriers.length===1 && !game.boss && game.approach.time>4"));
  tick(5);
  assert.equal(run("game.boss.type"), "citadel");
  for (let i = 2; i >= 0; i--) {
    run("game.points=5000;end('test');renderHUD()");
    elements.proceed.click();
    assert.equal(run("retries"), i);
    assert.equal(run("game.points"), 0);
    assert.equal(run("game.clock"), 0);
    assert.ok(run("game.mode==='playing' && !game.boss && !game.approach && game.shield>0"));
  }
  run("end('test');renderHUD()");
  elements.start.click();
  assert.ok(run("game.mode==='playing' && game.wave===0 && game.points===0 && retries===3"));
});
test("Death statistics, medals, rank and bounded chart history survive a reload", () => {
  let stored;
  const storage = {
    getItem: () => stored,
    setItem: (key, value) => {
      stored = value;
    },
  };
  const { run, elements } = createHarness(storage);
  run(
    "reset();game.stage=2;hitEnemy(makeTank(300),10);hitEnemy(makeEnemy('fighter'),10);game.boss=makeBoss(0);hitEnemy(game.boss,100);game.clock=183;game.points=31000;end('test');renderHUD()",
  );
  assert.match(elements["report-tally"].textContent, /1 aircraft · 1 tank · 1 boss/);
  assert.match(elements["report-awards"].textContent, /Giant slayer/);
  for (let i = 0; i < 10; i++) run("reset();game.points=" + i + ";end('test')");
  const h = createHarness(storage);
  assert.ok(
    h.run(
      "pilotRank()==='Marshal' && career.best.length===5 && career.recent.length===8 && career.longest===183 && career.earned.includes('Endurance')",
    ),
  );
  h.elements["ready-board"].click();
  assert.ok(h.elements.board.open);
  assert.equal(h.elements["time-chart"].children.length, 8);
  h.elements["close-board"].click();
  assert.equal(h.elements.board.open, false);
});
test("Thumbstick shares arrow speed, supports simultaneous fire and stops on release", () => {
  const { elements, run, tick } = createHarness();
  const stick = elements.stick;
  stick.bounds = { left: 0, top: 0, width: 100, height: 100 };
  elements.start.click();
  stick.emit("pointerdown", { clientX: 99, clientY: 50 });
  elements.fire.emit("pointerdown", { pointerId: 2 });
  tick(0.2);
  assert.ok(run("Math.abs(game.player.x-219)<.01 && game.projectiles.length>0"));
  stick.emit("pointercancel");
  elements.fire.emit("pointerup", { pointerId: 2 });
  tick(0.2);
  assert.ok(run("Math.abs(game.player.x-219)<.01 && !input.fire"));
});
test("Natural boss approach leaves existing terrain intact and only one deck on screen", () => {
  const { run } = createHarness();
  run(`for(const level of ["Easy","Normal","Hard"]){
    difficulty=level;
    for(let seed=1;seed<=24;seed++){
      reset({seed});
      for(let i=0;i<2100&&!game.boss;i++){

        const prior=game.buildings.slice();
        updateWorld(.025);updateWaves(.025);
        if(prior.some(b=>b.x+b.w>-60&&!game.buildings.includes(b)))throw Error("Terrain vanished");
        if(game.carriers.length>1)throw Error("Duplicate carrier");
        if(game.carriers.some(c=>game.buildings.some(b=>b.x<c.x+c.w && b.x+b.w>c.x)))throw Error("Deck overlap");
      }
      if(!game.boss||!game.carriers[0]?.vikrant)throw Error("Missing flagship");
    }
  }`);
});
test("INS Vikrant fires during the boss fight, then departs", () => {
  const { run } = createHarness();
  run(
    "reset();deployVikrant();game.carriers[0].x=160;game.boss=makeBoss(0,3);game.boss.x=715;for(let i=0;i<120;i++)updateWorld(.025)",
  );
  assert.ok(run("game.projectiles.some(s=>s.kind==='support') && game.carriers[0].station<8"));
  run("for(let i=0;i<75;i++){updateBoss(.025);updateProjectiles(.025)}");
  assert.ok(run("game.boss.hp<game.boss.max"));
  run("for(let i=0;i<500;i++)updateWorld(.025)");
  assert.equal(run("game.carriers.length"), 0);
});
test("Allied squad descends, shoots and leaves with armor and wingman", () => {
  const { run } = createHarness();
  run(
    "reset();autoSupport=false;dropSquad();callTank();callWingman();game.enemies=[makeEnemy('scout',560,100)];for(let i=0;i<90;i++)updateSquad(.025);draw()",
  );
  assert.ok(
    run(
      "game.troops.length===2 && game.troops[0].y>0 && game.projectiles.some(s=>s.team==='friendly')",
    ),
  );
  run("for(let i=0;i<410;i++){updateSquad(.025);updateSupport(.025);cleanCombat()}");
  assert.ok(
    run("!game.troops.length&&!game.support.wingmen.length&&!game.support.friendlyTanks.length"),
  );
});
test("Tour landmarks render and gold gates reward one precision pass each", () => {
  const { run } = createHarness();
  run("reset();for(let i=0;i<stops.length;i++){game.distance=(i*tourStride+210)/6.5;draw()}");
  assert.equal(run("new Set(stops.map(s=>s[1])).size"), 8);
  for (let i = 0; i < 8; i++)
    assert.equal(run("game.distance=(" + i + "*tourStride+210)/6.5;tourPosition().index"), i);
  run(
    "game.player.fuel=12;for(let i=0;i<3;i++){game.gate={x:150,y:190};updateGates(.01);updateGates(.01)};recordProgress(false)",
  );
  assert.ok(
    run(
      "game.gates===3&&game.points===1050&&game.player.fuel===57&&career.earned.includes('Precision pilot')",
    ),
  );
});
test("New aircraft pursue, hover and dash independently", () => {
  const { run } = createHarness();
  run(
    "reset();game.enemies=[makeEnemy('drone',550,90),makeEnemy('rotor',600,200),makeEnemy('delta',770,290)];game.enemies[1].timer=0;updateCombat(.1);draw()",
  );
  assert.ok(run("game.enemies[0].baseY>90 && game.enemies[1].x>598 && game.enemies[2].x<751"));
  assert.equal(run("game.projectiles.filter(s=>s.team==='hostile').length"), 3);
});
test("Patrol stays on station, Raptor rewards its defeat and survivors retreat", () => {
  const { run } = createHarness();
  run(
    "reset({seed:32});game.waveTimer=0;updateWaves(.01);for(let i=0;i<260;i++)updateCombat(.025)",
  );
  assert.ok(run("game.enemies.every(e=>e.x>350&&e.x<W)&&game.projectiles.length>=4"));
  run("var leader=game.enemies.find(e=>e.ace);hitEnemy(leader,5);hitEnemy(leader,1)");
  assert.equal(run("game.enemies.filter(e=>e.escort).length"), 1);
  run("hitEnemy(leader,50);game.waveTimer=1.5;updateWaves(.01)");
  assert.ok(run("game.shield===1&&game.tally.commanders===1&&game.enemies.every(e=>e.retreat)"));
});
test("Bastion locks, fires a barrage and loses repairs when the drone falls", () => {
  const { run } = createHarness();
  run(
    "reset();deployArmor();var armor=game.tanks[0];var bot=game.enemies[0];updateBastion(armor,1.8);game.player.x=400;draw()",
  );
  assert.equal(run("armor.lock.x"), 150);
  run("updateBastion(armor,1);hitEnemy(armor,6);repairArmor(bot,4)");
  assert.ok(run("game.projectiles.length===3 && armor.hp===armor.max-4"));
  run("hitEnemy(bot,9);updateCombat(.1)");
  assert.equal(run("armor.hp"), 14);
});
test("Cover orders protect Echo, failure adds a boss escort and success earns supplies", () => {
  for (const defend of [true, false]) {
    const { run, window, elements } = createHarness();
    run("reset();game.wave=2;deployArmor();game.player.fuel=25;");
    for (let i = 0; i < 720; i++) {
      run("updateEscort(.025);updateSquad(.025)");
      if (
        defend &&
        run("game.escort.state==='moving'&&game.escort.mortar<=1&&!game.escort.cooldown")
      ) {
        run("renderHUD()");
        if (i < 200) window.emit("keydown", { code: "KeyC" });
        else elements.cover.click();
        assert.ok(run("game.escort.cover>0&&!squadCover()"));
      }
    }
    assert.equal(run("game.escort.state"), defend ? "safe" : "lost");
    assert.equal(run("game.tally.escorts"), defend ? 1 : 0);
    assert.equal(run("game.shield"), defend ? 2 : 0);
    run(
      "game.enemies=[];game.waveTimer=0;game.approach={arrived:true,time:.01,carrier:true};updateWaves(.025)",
    );
    assert.equal(run("game.enemies.length"), defend ? 1 : 2);
    run("hitEnemy(game.boss,game.boss.max*.4)");
    assert.equal(run("game.enemies.length"), defend ? 4 : 5);
  }
});
test("The approach provides fuel and retries start fully fueled", () => {
  const { run } = createHarness();
  run("reset();game.player.fuel=1;approachBoss(1)");
  assert.equal(run("game.player.fuel"), 35);
  run("end('test');retryFlight()");
  assert.equal(run("game.player.fuel"), 100);
});
test("A successful bombing run cancels the mortar and clears the extraction route", () => {
  const { run } = createHarness();
  run(
    "reset();deployArmor();game.tanks[0].x=756;game.player.x=660;game.player.y=190;game.tanks[0].hp=5;dropBomb();for(let i=0;i<60;i++)updateProjectiles(.025);for(let i=0;i<480;i++)updateEscort(.025)",
  );
  assert.ok(
    run("game.tally.commanders===1 && game.escort.strength===3 && game.escort.state==='safe'"),
  );
});
test("Base construction, adjacency, swaps, upgrades and credit limits", () => {
  const { run, elements } = createHarness();
  elements["ready-base"].click();
  assert.ok(elements.station.open);
  elements.construct.click();
  assert.equal(run("station.credits"), 100);
  assert.equal(run('construct(2,"fuel")'), false);
  elements["site-1"].click();
  assert.match(elements["plan-perk"].textContent, /10%/);
  elements.construct.click();
  assert.ok(run("station.credits===0 && linked(0) && stationLoadout().fuel===.12"));
  assert.equal(run('construct(1,"armor")'), false);
  elements["move-base"].click();
  elements["site-5"].click();
  assert.ok(run("!linked(0) && stationLoadout().fuel===.06"));
  assert.ok(run("relocate(0,5) && station.plots[0].type==='armor'"));
  assert.ok(
    run(
      'station.credits=500; construct(5,"fuel")&&construct(5,"fuel")&&!construct(5,"fuel")&&station.credits===100',
    ),
  );
  elements["station-launch"].click();
  assert.equal(run("game.perks.fuel"), 0.18);
  assert.equal(elements.station.open, false);
});
test("Existing pilots keep scores and save their base and sound preference", () => {
  let disk = JSON.stringify({
    best: [{ score: 920, time: 13 }],
    recent: [],
    earned: ["Lifeline"],
    longest: 13,
  });
  const storage = {
    getItem: () => disk,
    setItem: (_, v) => {
      disk = v;
    },
  };
  const h = createHarness(storage);
  h.run('construct(2,"clinic");toggleSound()');
  const after = createHarness(storage);
  assert.ok(
    after.run(
      "career.best[0].score===920 && career.earned.includes('Lifeline') && station.plots[2].type==='clinic' && station.credits===100 && station.muted",
    ),
  );
  assert.ok(after.run("readStation({plots:[{level:1,type:'bogus'}],credits:-1}).credits===200"));
});
test("Banked rewards survive retries without duplicating credit or changing the current plane", () => {
  const { run } = createHarness();
  run(
    'reset();game.kills=2;end("test");construct(1,"armor");retryFlight();game.kills=2;end("again")',
  );
  assert.ok(run("game.payment===0&&station.credits===120&&game.perks.armor===0"));
  run('retryFlight();game.kills=3;end("test")');
  assert.ok(run("station.credits===130&&game.payment===10"));
  run("reset();damage(20)");
  assert.equal(run("game.player.health"), 81);
});
test("Boss artifacts stay locked until recovered, equip one at a time and persist", () => {
  let disk;
  const storage = {
    getItem: () => disk,
    setItem: (_, v) => {
      disk = v;
    },
  };
  const { run } = createHarness(storage);
  assert.equal(run("equipRelic(1)"), false);
  run("reset();for(let i=0;i<3;i++){game.boss=makeBoss(i,3);hitEnemy(game.boss,999)}");
  assert.ok(run("station.found.every(Boolean)&&station.credits===680"));
  assert.ok(run("equipRelic(0);reset();game.shield===1"));
  assert.ok(run("equipRelic(1);reset();game.shield===0&&game.rapid===12"));
  run("equipRelic(2)");
  assert.ok(
    createHarness(storage).run(
      "reset();game.pickups=[{kind:'shield',x:205,y:190}];updatePickups(.01);game.shield===2&&game.rapid===0",
    ),
  );
});
test("Base facilities change actual sortie costs and timers", () => {
  const { run } = createHarness();
  run(
    "station.credits=600;Object.keys(facilities).forEach((type,i)=>construct(i,type));reset();movePlayer(.2);callTank();dropBomb();game.pickupTimer=0;updatePickups(.01)",
  );
  assert.ok(
    run(
      "game.support.tankCooldown<23 && game.player.bombCooldown<game.plane.bomb && game.pickupTimer<12 && game.player.fuel>99.55",
    ),
  );
  run(
    "game.carriers=[makeCarrier(80)];game.player.dock=game.carriers[0].id;game.player.dockOffset=70;input.y=LAND_Y;game.player.health=40;movePlayer(.1)",
  );
  assert.ok(run("game.player.health>43"));
});
test("A clear banks one score, unlocks the next jet and resumes the saved mission", () => {
  let saved;
  const store = { getItem: () => saved, setItem: (_, value) => (saved = value) };
  const { run, elements, tick } = createHarness(store);
  elements["ready-hangar"].click();
  elements["next-jet"].click();
  assert.ok(elements["launch-jet"].disabled);
  elements["hangar-close"].click();
  run("reset();game.tally.escorts=1;game.boss=makeBoss(0);hitEnemy(game.boss,100)");
  assert.equal(run("game.mode"), "flyout");
  tick(0.5);
  assert.ok(run("game.player.x>200"));
  tick(2);
  run("renderHUD()");
  assert.ok(
    run("game.mode==='complete'&&game.bonus&&career.recent.length===1&&career.cleared===1"),
  );
  elements.proceed.click();
  assert.equal(run("game.stage"), 1);
  const restored = createHarness(store);
  assert.equal(restored.run("game.stage"), 1);
  restored.elements["ready-hangar"].click();
  restored.elements["next-jet"].click();
  assert.equal(restored.elements["launch-jet"].disabled, false);
});
test("Critical hull resists hits but can still be destroyed", () => {
  const { run } = createHarness();
  run("reset();game.player.health=20;damage(20)");
  assert.equal(run("game.player.health"), 11);
  run("game.player.immune=0;damage(40)");
  assert.equal(run("game.mode"), "over");
});
test("Ship sails at the waterline and takes deck bomb damage", () => {
  const { run } = createHarness();
  run(
    "reset();callTank();game.tanks=[makeTank()];approachBoss(.1);game.boss=makeBoss(4);updateBoss(.1);bombBlast({x:game.boss.x,y:448,damage:5});draw()",
  );
  assert.ok(
    run(
      "game.boss.hp===game.boss.max-5&&game.boss.y>420&&!game.tanks.length&&!game.support.friendlyTanks.length&&!callTank()",
    ),
  );
});
test("Six facility tiers survive loading and enforce the cap", () => {
  const { run } = createHarness();
  assert.ok(
    run(
      "station.credits=5000;buildingCosts.every(()=>construct(0,'fuel'))&&!construct(0,'fuel')&&readStation(station).plots[0].level===6",
    ),
  );
});
test("Midnight Paris offers three reachable gates before the Hard coastline", () => {
  const { run } = createHarness();
  run(`missionIndex=1;difficulty="Hard";unfairOn=true;reset({seed:321});
    for(let i=0;i<650&&!game.sea;i++){
      input.x=150;input.y=game.gate?.y??160;update(.05);
    }`);
  assert.ok(run("game.sea && mission().qualifies()"));
});
test("Campaign routes progress in sequence across all boss classes", () => {
  const { run } = createHarness();
  run(`unfairOn=true;
 for(let stage=0;stage<missions.length;stage++){
 reset({seed:stage});
 const seen=[];
 for(let frame=0;frame<1200&&game.mode!=="complete";frame++){
 update(.1);
 if(game.stage!==stage)throw Error("wrong stage");
 if(game.sea&&(game.tanks.length||game.support.friendlyTanks.length||game.buildings.length))throw Error("land unit offshore");
 if(game.boss){draw();seen.push(game.boss.type);hitEnemy(game.boss,999)}
 }
 if(game.mode!=="complete"||seen.join()!==mission().bosses.map(i=>BOSS_TYPES[i].type).join())throw Error("wrong targets");
 }`);
  assert.equal(run("career.cleared"), 6);
});
test("Prism unlocks on the final clear and fires three-damage laser pulses", () => {
  const { run, elements } = createHarness();
  run(
    "career.cleared=5;missionIndex=5;reset();game.tally.bosses=2;game.boss=makeBoss(4);hitEnemy(game.boss,999);flyout(2);renderHUD()",
  );
  assert.match(elements["report-title"].textContent, /Prism/);
  elements["hangar-open"].click();
  elements["prev-jet"].click();
  elements["launch-jet"].click();
  run("firePlayer();draw()");
  assert.ok(
    run(
      "game.projectiles[0].kind==='laser'&&game.projectiles[0].damage===3&&game.projectiles[0].vx>1000",
    ),
  );
});
test("One repair delivery per boss, interceptable during descent", () => {
  for (const intercept of [false, true]) {
    const { run } = createHarness();
    run(
      "reset();game.boss=makeBoss(0,3);hitEnemy(game.boss,16);var chopper=game.enemies.find(e=>e.delivery===0);var before=game.boss.hp;for(let i=0;i<120;i++)updateCombat(.025);draw()",
    );
    assert.ok(run("chopper.delivery>0&&chopper.delivery<1"));
    if (intercept) run("hitEnemy(chopper,5)");
    run("for(let i=0;i<100;i++)updateCombat(.025);advanceBossPhase(game.boss)");
    assert.equal(run("game.boss.hp-before"), intercept ? 0 : 7);
    run("hitEnemy(game.boss,19)");
    assert.equal(run("game.enemies.filter(e=>e.delivery!==undefined).length"), 1);
  }
});
test("Long deterministic simulation with real rendering and no NaN state", () => {
  reset();
  run("missionIndex=5;reset({seed:2026});toggleUnfair();input.fire=true;");
  for (let i = 0; i < 3600; i++) {
    run(
      "input.fire=true;input.x=170;input.y=game.boss?game.boss.y:155+Math.sin(game.clock)*90;if(game.support.tankCooldown<=0)callTank();if(game.support.wingCooldown<=0)callWingman();if(game.boss&&game.powers.freeze<=0)freezeBoss();update(.05);",
    );
    if (i % 120 === 0) run("draw();renderHUD()");
  }
  equal("game.mode", "complete");
  ok("game.tally.bosses===3&&game.kills>10");
  ok(
    "Number.isFinite(game.points)&&Number.isFinite(game.player.x)&&Number.isFinite(game.player.y)&&game.projectiles.length<400",
  );
  console.log(
    "  Simulation summary:",
    run(
      "JSON.stringify({seconds:Math.floor(game.clock),wave:game.wave,kills:game.kills,points:game.points,rescued:game.rescue.rescued,projectiles:game.projectiles.length})",
    ),
  );
});
console.log("\n" + passed + " tests passed; native Canvas: " + h.native);
