// Retries belong to the sortie. Restoring a snapshot must never restore spent lives.
let checkpoint = null;
let retries = 3;
function saveCheckpoint() {
  const { rng, ...state } = game;
  checkpoint = { state: structuredClone(state), seed: rng.state() };
}
function continueFlight() {
  input.arrows.clear();
  input.x = game.player.x;
  input.y = game.player.y;
  input.fire = input.turbo = input.active = input.keyboard = false;
  game.mode = "playing";
  game.assisted ||= unfairOn;
  game.player.immune = Math.max(game.player.immune, 2);
}
function retryFlight() {
  if (!checkpoint || !retries) {
    reset();
    return;
  }
  retries--;
  Object.assign(game, structuredClone(checkpoint.state), { rng: seededRandom(checkpoint.seed) });
  game.pickupTimer = Math.min(game.pickupTimer, dropInterval() / 2);
  game.shield = Math.max(game.shield, 1);
  continueFlight();
  notify("Level restored · " + retries + " retries left");
}
function approachBoss(dt) {
  if (!game.approach) {
    game.sea = true;
    game.tanks = [];
    game.support.friendlyTanks = [];
    game.troops = [];
    game.approach = { time: game.tally.bosses ? 4 : 9, carrier: game.tally.bosses > 0 };
    game.player.fuel = Math.max(game.player.fuel, 35);
    playEffect("boss");
    notify("Atlas · Contact offshore. Break formation!");
  }
  const a = game.approach;
  a.time -= dt;
  if (!a.carrier && a.time <= 6.5) {
    a.carrier = true;
    deployVikrant();
    tone(660);
  }
}
