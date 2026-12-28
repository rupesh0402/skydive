function initStation() {
  const dialog = el("station");
  let selected = 0,
    plan = "fuel",
    moving = false;
  const keys = Object.keys(facilities);
  function selectPlot(i) {
    selected = i;
    plan = station.plots[i]?.type || keys.find((k) => !station.plots.some((p) => p?.type === k));
  }
  function redraw(message = "") {
    const plots = station.plots;
    const site = plots[selected],
      item = facilities[plan];
    el("credits").textContent = station.credits.toLocaleString() + " CR";
    el("base-level").textContent = plots.filter(Boolean).length + " / 6 facilities";
    plots.forEach((plot, i) => {
      const tile = el("site-" + i);
      tile.setAttribute("aria-pressed", String(selected === i));
      tile.setAttribute("data-type", plot?.type || "empty");
      el("site-label-" + i).textContent = plot
        ? (linked(i) ? "◆ " : "") + facilities[plot.type].name + " · " + plot.level
        : "+ Site 0" + (i + 1);
    });
    el("plot-name").textContent =
      "SITE 0" + (selected + 1) + (site ? "  /  LEVEL " + site.level : "  /  VACANT");
    el("site-title").textContent = site ? item.name : "Choose a facility";
    el("catalog").hidden = !!site;
    for (const key of keys) {
      const built = plots.some((p) => p?.type === key);
      const option = el("plan-" + key);
      option.disabled = built;
      option.setAttribute("aria-pressed", String(key === plan));
      el("plan-name-" + key).textContent = facilities[key].name + (built ? " ✓" : "");
    }
    const level = site?.level || 0;
    const extra = Number(linked(selected, plan));
    const cost = buildingCosts[level];
    el("plan-perk").textContent =
      (level ? (level + extra) * item.step + "%" + (cost ? " → " : "") : "") +
      (cost ? (level + extra + 1) * item.step + "%" : "") +
      " " +
      item.bonus;
    el("plan-pair").textContent =
      (extra ? (site ? "Linked to " : "Will link to ") : "Build beside ") +
      facilities[item.partner].name +
      (extra ? "" : " for an extra tier.");
    el("construct").disabled = moving || !cost || cost > station.credits;
    el("construct").textContent = cost
      ? (level ? "Upgrade" : "Build") + " · " + cost + " CR"
      : "Fully upgraded";
    el("move-base").hidden = !site;
    el("move-base").textContent = moving ? "Cancel" : "Move";
    el("station-status").textContent = moving
      ? "Select another site to move or swap for free."
      : message ||
        (cost > station.credits
          ? "Earn " + (cost - station.credits) + " more credits to continue."
          : "Changes apply to new sorties.");
    relics.forEach((relic, i) => {
      const btn = el("artifact-" + i),
        active = i === station.equipped;
      btn.disabled = !station.found[i];
      btn.setAttribute("aria-pressed", String(active));
      btn.textContent =
        (active ? "◆ " : "◇ ") +
        relic.name +
        "\n" +
        (station.found[i] ? relic.bonus : "Defeat " + BOSS_TYPES[i].name);
    });
    el("save-state").textContent = storageAvailable
      ? "Saved in this browser"
      : "Session only · Storage unavailable";
    el("audio-toggle").textContent = station.muted ? "Sound off" : "Sound on";
    el("station-launch").textContent = game.mode === "ready" ? "Launch sortie ↗" : "New sortie ↗";
  }
  function open() {
    if (game.mode === "playing") togglePause();
    moving = false;
    selectPlot(Math.max(0, station.plots.indexOf(null)));
    redraw();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const id of ["ready-base", "report-base", "base-open"])
    el(id).addEventListener("click", open);
  el("station-close").addEventListener("click", () => dialog.close());
  el("station-launch").addEventListener("click", () => {
    dialog.close();
    launchSortie();
  });
  for (let i = 0; i < 6; i++)
    el("site-" + i).addEventListener("click", () => {
      if (moving) relocate(selected, i);
      moving = false;
      selectPlot(i);
      redraw();
    });
  for (const key of keys)
    el("plan-" + key).addEventListener("click", () => {
      plan = key;
      redraw();
    });
  el("construct").addEventListener("click", () => {
    if (!construct(selected, plan)) return;
    playEffect("construction");
    redraw(facilities[plan].name + " ready for your next sortie.");
  });
  el("move-base").addEventListener("click", () => {
    moving = !moving;
    redraw();
  });
  relics.forEach((_, i) =>
    el("artifact-" + i).addEventListener("click", () => {
      equipRelic(i);
      redraw();
    }),
  );
  el("audio-toggle").addEventListener("click", () => {
    toggleSound();
    redraw();
  });
}
