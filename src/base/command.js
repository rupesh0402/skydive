// The base belongs to the pilot. A sortie only gets a snapshot of its bonuses.
const facilities = {
  fuel: { name: "Fuel depot", bonus: "lower fuel burn", step: 6, partner: "armor" },
  armor: { name: "Workshop", bonus: "less hull damage", step: 5, partner: "fuel" },
  tower: { name: "Control tower", bonus: "shorter support cooldowns", step: 6, partner: "arsenal" },
  arsenal: { name: "Arsenal", bonus: "shorter bomb cooldown", step: 7, partner: "tower" },
  clinic: { name: "Field hospital", bonus: "faster carrier repairs", step: 20, partner: "radar" },
  radar: { name: "Radar array", bonus: "faster supply drops", step: 8, partner: "clinic" },
};
const relics = [
  { name: "Citadel plating", bonus: "Start with one shield" },
  { name: "Talon core", bonus: "Start with 12s rapid fire" },
  { name: "Hydra lens", bonus: "Wider pickup range" },
];
const buildingCosts = [100, 160, 240, 400, 650, 950];
function readStation(data) {
  const plots = Array(6).fill(null);
  const seen = new Set();
  for (let i = 0; i < plots.length; i++) {
    const site = data?.plots?.[i];
    if (
      !site ||
      !Object.hasOwn(facilities, site.type) ||
      seen.has(site.type) ||
      !Number.isInteger(site.level) ||
      site.level < 1 ||
      site.level > buildingCosts.length
    )
      continue;
    plots[i] = { type: site.type, level: site.level };
    seen.add(site.type);
  }
  const found = relics.map((_, i) => data?.found?.[i] === true);
  return {
    plots,
    credits: Number.isSafeInteger(data?.credits) && data.credits >= 0 ? data.credits : 200,
    found,
    equipped: Number.isInteger(data?.equipped) && found[data.equipped] ? data.equipped : null,
    muted: data?.muted === true,
  };
}
const station = readStation(career.station);
career.station = station;
function linked(i, type = station.plots[i]?.type) {
  if (!type) return false;
  const j = station.plots.findIndex((s) => s?.type === facilities[type].partner);
  return (
    j >= 0 && Math.abs((i % 3) - (j % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) === 1
  );
}
function stationLoadout() {
  const perks = { relic: station.equipped };
  for (const [type, entry] of Object.entries(facilities)) {
    const i = station.plots.findIndex((p) => p?.type === type);
    const tiers = i < 0 ? 0 : station.plots[i].level + Number(linked(i));
    perks[type] = (tiers * entry.step) / 100;
  }
  return perks;
}
function construct(i, type) {
  if (!Number.isInteger(i) || i < 0 || i >= 6 || !Object.hasOwn(facilities, type)) return false;
  const site = station.plots[i];
  if (site ? site.type !== type : station.plots.some((p) => p?.type === type)) return false;
  const level = site?.level || 0;
  const cost = buildingCosts[level];
  if (!cost || station.credits < cost) return false;
  station.credits -= cost;
  station.plots[i] = { type, level: level + 1 };
  saveCareer();
  return true;
}
function relocate(from, to) {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    !station.plots[from] ||
    to < 0 ||
    to >= 6 ||
    from === to
  )
    return false;
  const p = station.plots;
  [p[from], p[to]] = [p[to], p[from]];
  saveCareer();
  return true;
}
function equipRelic(i) {
  if (!Number.isInteger(i) || !station.found[i]) return false;
  station.equipped = station.equipped === i ? null : i;
  saveCareer();
  return true;
}

// Keep this watermark outside the checkpoint so repeated attempts cannot pay twice.
let sortiePaid = 0;
function bankRewards() {
  const t = game.tally;
  const total =
    game.kills * 10 +
    t.commanders * 40 +
    t.escorts * 80 +
    t.bosses * 150 +
    game.rescue.rescued * 60 +
    game.gates * 15;
  game.payment = Math.max(0, total - sortiePaid);
  sortiePaid += game.payment;
  station.credits += game.payment;
}
function recoverRelic(boss) {
  const i = BOSS_TYPES.findIndex((b) => b.type === boss.type);
  if (i < 0 || !relics[i] || station.found[i]) return "";
  station.found[i] = true;
  return relics[i].name;
}
