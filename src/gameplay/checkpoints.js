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
  notify("Checkpoint restored · " + retries + " retries left");
}
function approachBoss(dt) {
  // A radio rendezvous works at any altitude, including while docked.
  if (!game.approach) {
    game.approach = { time: 9, carrier: false, arrived: false };
    tone(330);
  }
  const a = game.approach;
  a.time -= dt;
  if (!a.arrived && a.time <= 8) {
    a.arrived = true;
    a.time = 8;
    game.mode = "checkpoint";
    input.fire = input.turbo = false;
    recordProgress(false);
    saveCheckpoint();
    return;
  }
  if (!a.carrier && a.time <= 5) {
    a.carrier = true;
    const deck = makeCarrier(620);
    // All terrain scrolls at the same speed. Reserve a clear approach to the deck.
    game.buildings = game.buildings.filter(
      (b) => b.x + b.w < deck.x - 50 || b.x > deck.x + deck.w + 50,
    );
    game.carriers = game.carriers.filter(
      (c) => c.id === game.player.dock || c.x + c.w < deck.x - 30 || c.x > deck.x + deck.w + 30,
    );
    game.carriers.push(deck);
    game.worldTimer = Math.max(game.worldTimer, 1);
    notify("Carrier ready · descend onto the deck for repairs", 5);
    tone(660);
  }
}
