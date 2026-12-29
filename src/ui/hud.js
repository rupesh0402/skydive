// Project simulation state onto the instruments.
const el = (id) => document.getElementById(id);
function renderHUD() {
  if (mobileFlight()) renderRadar();
  el("ready-menu").hidden = game.mode !== "ready";
  el("loadout").textContent = (usingSketch() ? "Custom" : game.plane.name) + " · " + difficulty;
  const p = game.player,
    s = game.support,
    r = game.rescue;
  el("hull-value").textContent = Math.ceil(p.health) + "%";
  el("fuel-value").textContent = Math.ceil(p.fuel) + "%";
  el("hull-bar").style.width = p.health + "%";
  el("fuel-bar").style.width = p.fuel + "%";
  el("hull-bar").style.background = p.health < 25 ? "#ed796d" : "";
  el("fuel-bar").style.background = p.fuel < 20 ? "#ed796d" : "";
  el("wave").textContent = String(game.stage + 1).padStart(2, "0");
  el("score").textContent = game.points.toLocaleString("en-US");
  el("distance").textContent = Math.floor(game.distance).toLocaleString("en-US");
  el("hits").textContent = game.kills + " / ×" + Math.max(1, game.combo);
  el("weather-label").textContent =
    WEATHER_NAMES[game.weather.kind] +
    (game.weather.kind === "clear" ? "" : " · " + Math.ceil(Math.max(0, game.weather.timer)) + "s");
  el("buff-label").textContent = unfairOn
    ? "Unfair protection • rapid fire"
    : "Shield " +
      game.shield +
      " · Weapon " +
      (game.rapid > 0 ? Math.ceil(game.rapid) + "s" : "normal");
  el("flight-status").textContent =
    game.mode === "playing"
      ? p.dock
        ? "ON DECK"
        : p.fuel <= 0
          ? "OUT OF FUEL"
          : "IN FLIGHT"
      : game.mode === "complete"
        ? "LEVEL CLEAR"
        : game.mode === "over"
          ? "SORTIE ENDED"
          : game.mode === "paused"
            ? "PAUSED"
            : "STANDBY";
  const rescueText = {
    waiting: "Awaiting distress signal",
    search: "Locate & hover near SOS · " + Math.ceil(r.timer) + "s",
    carrying: "SURVIVOR ABOARD — land on carrier",
    complete: "Delivered · " + r.rescued + " rescued",
    missed: "Signal lost · " + r.rescued + " rescued",
  };
  el("rescue-status").textContent = rescueText[r.state];
  const team = game.escort;
  const inField = team?.state === "moving" && Number.isFinite(team.mortar) && !game.approach;
  const cover = el("cover");
  cover.hidden = !inField;
  el("objective-title").hidden = el("objective").hidden = !!inField;
  if (inField) {
    cover.disabled = game.mode !== "playing" || team.cooldown > 0 || team.age < crossing.descent;
    cover.setAttribute("data-alert", String(team.mortar <= 1.5 && !team.cover));
    cover.textContent =
      team.age < crossing.descent
        ? "Echo landing"
        : team.cover
          ? "In cover"
          : team.cooldown
            ? "Ready in " + Math.ceil(team.cooldown) + "s"
            : team.mortar <= 1.5
              ? "Cover now! · C"
              : "Take cover · C";
  }
  el("objective").textContent = game.boss
    ? game.tally.bosses + 1 + "/" + mission().bosses.length + " · " + game.boss.name
    : game.approach
      ? "Prepare for boss"
      : team?.state === "moving"
        ? "Escort Echo to the flag"
        : team?.state === "safe"
          ? "Echo extracted"
          : team?.state === "lost"
            ? "Echo lost"
            : game.enemies.some((e) => e.ace && !e.dead && !e.retreat)
              ? "Defeat Raptor"
              : "Destroy " +
                game.objective +
                " hostiles (" +
                game.kills +
                "/" +
                game.objective +
                ")";
  if (game.mode === "ready") el("objective").textContent = mission().challenge + " · +1500";
  if (game.mode === "complete" || game.mode === "flyout")
    el("objective").textContent = "Airspace secured";
  const notice =
    game.noticeTime > 0
      ? game.notice
      : game.mode === "playing"
        ? "Stay alert. Watch fuel and hull."
        : "Ready for deployment.";
  if (el("notification").textContent !== notice) el("notification").textContent = notice;
  showReport();
  el("start").disabled = game.mode === "flyout";
  el("start").textContent =
    game.mode === "complete"
      ? nextAction()
      : game.mode === "ready"
        ? "Start sortie ↗"
        : game.mode === "over"
          ? "Fly again ↗"
          : "Restart sortie";
  el("pause").disabled = !["playing", "paused"].includes(game.mode);
  el("pause").textContent = game.mode === "paused" ? "Resume" : "Pause";
  const playing = game.mode === "playing";
  const timers = [];
  for (const [id, label, seconds] of [
    ["wing", "Ally", s.wingCooldown],
    ["strike", "Strike", s.strikeCooldown],
    ["tank", "Tank", s.tankCooldown],
  ]) {
    const offline = game.sea && (id === "tank" || id === "strike");
    const time = offline ? "Land only" : seconds > 0 ? Math.ceil(seconds) + "s" : "Ready";
    if (!offline) timers.push(label + " " + time);
    el(id + "-status").textContent = time;
    el(id + "-support").hidden = autoSupport;
    el(id + "-support").disabled = offline || !playing || seconds > 0;
  }
  el("support-timers").hidden = !autoSupport;
  el("support-timers").textContent = timers.join(" · ");
  el("support-mode").textContent = autoSupport ? "Auto support" : "Manual";
  el("support-mode").setAttribute("aria-pressed", String(autoSupport));
  for (const key of ["black-hole", "freeze", "turbo"]) el(key).hidden = !unfairOn;
  el("fire").disabled = !playing;
  el("bomb").disabled = !playing || p.bombCooldown > 0.05 || !!p.dock;
  el("unfair-toggle").textContent = "Unfair: " + (unfairOn ? "ON" : "OFF");
  el("unfair-toggle").setAttribute("aria-pressed", String(unfairOn));
  el("black-hole").disabled = !playing || !unfairOn;
  el("freeze").disabled = !playing || !unfairOn || !game.boss;
  el("turbo").disabled = !playing || !unfairOn;
}
function showReport() {
  const stopped = game.mode === "complete";
  el("report").hidden = !stopped && game.mode !== "over";
  if (el("report").hidden) return;
  el("report-base").textContent = "Base · " + sortiePaid + " CR this sortie";
  const t = game.tally;
  el("report-kicker").textContent = stopped
    ? "LEVEL CLEAR · " + mission().name
    : "SORTIE ENDED · " + game.reason;
  el("report-title").textContent = stopped
    ? game.stage === missions.length - 1
      ? game.unlock || "Campaign complete"
      : game.unlock || "Mission accomplished"
    : pilotRank() + (game.placing ? " · #" + game.placing + " high score" : "");
  el("report-score").textContent =
    game.points.toLocaleString() +
    " pts · Level " +
    (game.stage + 1) +
    " · " +
    flightTime(game.clock);
  el("report-awards").textContent = game.awards.map((name) => "★ " + name).join(" · ");
  el("report-tally").textContent =
    t.jets +
    " aircraft · " +
    t.tanks +
    (t.tanks === 1 ? " tank · " : " tanks · ") +
    t.bosses +
    (t.bosses === 1 ? " boss · " : " bosses · ") +
    game.rescue.rescued +
    " rescued · " +
    game.gates +
    (game.gates === 1 ? " ring" : " rings") +
    " · " +
    t.commanders +
    " commanders · " +
    t.escorts +
    " squads saved";
  el("report-lives").textContent = stopped
    ? (game.bonus ? "+1,500 · " : "Missed · ") +
      mission().challenge +
      " · Next: " +
      missions[missionIndex].name
    : retries
      ? "Retry level " + (game.stage + 1) + " · " + retries + " left"
      : "Restart level with a fresh loadout";
  el("proceed").textContent = stopped ? nextAction() : retries ? "Fly again" : "Restart";
}
function nextAction() {
  return game.stage === missions.length - 1 ? "Replay campaign" : "Next level ↗";
}
