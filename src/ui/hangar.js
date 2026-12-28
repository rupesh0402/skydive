function initHangar() {
  const dialog = el("hangar");
  const preview = el("jet-preview").getContext("2d");
  let index = 0;
  function show() {
    const plane = fleet[index];
    el("launch-jet").disabled = index > career.cleared;
    el("launch-jet").textContent =
      index > career.cleared ? "Clear level " + index + " to unlock" : "Launch " + plane.name;
    el("plane-name").textContent = plane.name;
    el("plane-role").textContent = plane.role + " · " + (index + 1) + " / " + fleet.length;
    el("plane-stats").textContent =
      "Speed " +
      plane.speed +
      " px/s · Guns " +
      (1 / plane.gun).toFixed(1) +
      "/s · Bomb " +
      plane.bomb +
      "s · Damage taken " +
      Math.round(plane.damage * 100) +
      "%";
    preview.clearRect(0, 0, 360, 180);
    drawJet(preview, plane, 180, 90, -0.08, 4.3);
  }
  function selectLevel(name) {
    el("difficulty").value = name;
    for (const key of Object.keys(difficulties))
      el("level-" + key).setAttribute("aria-pressed", String(key === name));
    el("level-detail").textContent = {
      Easy: "40% less damage · 35% more time between waves",
      Normal: "Standard damage · Waves every 11–13 seconds",
      Hard: "40% more damage · 25% less time between waves",
    }[name];
  }
  for (const name of Object.keys(difficulties))
    el("level-" + name).addEventListener("click", () => selectLevel(name));
  function openHangar() {
    if (game.mode === "playing") togglePause();
    index = selectedPlane;
    selectLevel(difficulty);
    show();
    dialog.showModal();
  }
  el("hangar-open").addEventListener("click", openHangar);
  el("ready-hangar").addEventListener("click", openHangar);
  el("prev-jet").addEventListener("click", () => {
    index = (index + fleet.length - 1) % fleet.length;
    show();
  });
  el("next-jet").addEventListener("click", () => {
    index = (index + 1) % fleet.length;
    show();
  });
  el("hangar-close").addEventListener("click", () => dialog.close());
  el("launch-jet").addEventListener("click", () => {
    if (index > career.cleared) return;
    selectedPlane = index;
    presetActive = true;
    difficulty = el("difficulty").value;
    dialog.close();
    launchSortie();
  });
}
