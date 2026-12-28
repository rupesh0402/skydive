// Boss indices refer to BOSS_TYPES. Each clear opens the next mission and airframe.
const missions = [
  {
    name: "Channel Run",
    challenge: "Extract Echo",
    qualifies: () => game.tally.escorts > 0,
    bosses: [0],
    stop: 0,
  },
  {
    name: "Midnight Paris",
    challenge: "Fly through three rings",
    qualifies: () => game.gates >= 3,
    bosses: [3],
    stop: 0,
    night: true,
  },
  {
    name: "Sea Spear",
    challenge: "Deliver a survivor",
    qualifies: () => game.rescue.rescued > 0,
    bosses: [1, 4],
    stop: 2,
  },
  {
    name: "Black Horizon",
    challenge: "Defeat both commanders",
    qualifies: () => game.tally.commanders === 2,
    bosses: [3, 2],
    stop: 4,
    night: true,
  },
  {
    name: "Pacific Shield",
    challenge: "Save all three soldiers",
    qualifies: () => game.tally.escorts && game.escort?.strength === 3,
    bosses: [4, 0, 1],
    stop: 5,
  },
  {
    name: "Last Armada",
    challenge: "Finish with 50% hull",
    qualifies: () => game.player.health >= 50,
    bosses: [1, 2, 4],
    stop: 7,
    night: true,
  },
];
if (!Number.isInteger(career.cleared) || career.cleared < 0 || career.cleared > missions.length)
  career.cleared = 0;
let missionIndex = Math.min(career.cleared, missions.length - 1);
function mission() {
  return missions[game.stage];
}
function initCampaign() {
  const menu = el("mission-select");
  missions.forEach((m, i) => {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent =
      i +
      1 +
      " · " +
      m.name +
      " · " +
      m.bosses.length +
      (m.bosses.length === 1 ? " boss" : " bosses");
    option.disabled = i > career.cleared;
    menu.appendChild(option);
  });
  menu.value = String(missionIndex);
  menu.addEventListener("change", () => {
    missionIndex = Number(menu.value);
    reset({ mode: "ready" });
    draw();
    renderHUD();
  });
}
function beginFlyout() {
  game.mode = "flyout";
  game.projectiles = [];
  game.enemies = [];
  game.player.immune = 0;
  game.bonus = Boolean(mission().qualifies());
  if (game.bonus) game.points += 1500;
  game.player.dock = null;
  game.sectorClear = 0;
  game.departure = 0;
  input.fire = input.turbo = false;
  game.unlock = "";
  if (game.stage >= career.cleared) {
    career.cleared = game.stage + 1;
    if (fleet[career.cleared]) game.unlock = fleet[career.cleared].name + " unlocked";
  }
  missionIndex = (game.stage + 1) % missions.length;
  recordProgress(true);

  notify("Atlas · Airspace clear. Punch it, lead!");
}
function flyout(dt) {
  game.departure += dt;
  const p = game.player;
  game.distance += dt * (12 + game.departure * 54);
  p.x += dt * (120 + game.departure * 540);
  p.y = lerp(p.y, 120, Math.min(1, dt * 2));
  p.bank = -0.1;
  updateEffects(dt);
  if (game.departure >= 1.85) game.mode = "complete";
}
