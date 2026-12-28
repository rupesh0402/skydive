// Keep the record small and local. The game also works with storage disabled.
const recordKey = "skyline-flight.career.v1";
const ranks = [
  [0, "Newbie"],
  [1000, "Pilot"],
  [3000, "Ace"],
  [7500, "Captain"],
  [15000, "General"],
  [30000, "Marshal"],
];
const medals = [
  ["Guardian", "Escort Echo to extraction", (g) => g.tally.escorts >= 1],
  ["Head hunter", "Defeat two enemy commanders", (g) => g.tally.commanders >= 2],
  ["Precision pilot", "Fly through 3 gold rings", (g) => g.gates >= 3],
  ["First light", "Destroy an aircraft", (g) => g.tally.jets >= 1],
  ["Tank hunter", "Destroy 2 tanks", (g) => g.tally.tanks >= 2],
  ["Sky ace", "Destroy 10 aircraft", (g) => g.tally.jets >= 10],
  ["Lifeline", "Deliver a survivor", (g) => g.rescue.rescued > 0],
  ["Giant slayer", "Defeat a boss", (g) => g.tally.bosses > 0],
  ["Triple crown", "Defeat 3 bosses", (g) => g.tally.bosses >= 3],
  ["Endurance", "Fly for 3 minutes", (g) => g.clock >= 180],
];
let storageAvailable = true;
function readCareer() {
  const blank = { recent: [], best: [], earned: [], longest: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(recordKey));
    if (
      saved &&
      ["recent", "best", "earned"].every((k) => Array.isArray(saved[k])) &&
      [...saved.recent, ...saved.best].every(
        (row) => Number.isFinite(row?.score) && Number.isFinite(row?.time),
      ) &&
      Number.isFinite(saved.longest)
    )
      return saved;
  } catch {
    storageAvailable = false;
  }
  return blank;
}
const career = readCareer();
function pilotRank() {
  const high = career.best[0]?.score || 0;
  return ranks.filter(([threshold]) => high >= threshold).at(-1)[1];
}
function flightTime(seconds) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}
function recordProgress(finished) {
  const before = pilotRank();
  const earned = [];
  for (const [name, , qualifies] of medals) {
    if (!career.earned.includes(name) && qualifies(game)) {
      career.earned.push(name);
      earned.push(name);
    }
  }
  if (finished) {
    const row = {
      score: game.points,
      time: Math.floor(game.clock),
      wave: game.wave,
      stage: game.stage + 1,
      difficulty,
      assisted: game.assisted,
    };
    career.recent = [...career.recent, row].slice(-8);
    career.best = [...career.best, row]
      .sort((a, b) => b.score - a.score || b.time - a.time)
      .slice(0, 5);
    career.longest = Math.max(career.longest, row.time);
    game.placing = career.best.indexOf(row) + 1;
  }
  if (before !== pilotRank()) earned.unshift("Promoted to " + pilotRank());
  game.awards = earned;
  bankRewards();
  saveCareer();
}
function saveCareer() {
  try {
    localStorage.setItem(recordKey, JSON.stringify(career));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}
