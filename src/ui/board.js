// Use text nodes for all saved values, including records loaded from disk.
function boardItem(parent, tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  parent.appendChild(node);
  return node;
}
function showBoard() {
  if (game.mode === "playing") togglePause();
  const high = career.best[0]?.score || 0;
  const next = ranks.find(([score]) => score > high);
  el("rank-name").textContent = pilotRank();
  el("rank-next").textContent = next
    ? (next[0] - high).toLocaleString() + " pts to " + next[1]
    : "Highest rank achieved";
  el("rank-fill").style.width = (next ? (100 * high) / next[0] : 100) + "%";
  el("personal-best").textContent =
    high.toLocaleString() + " pts · Longest flight " + flightTime(career.longest);
  const chart = el("time-chart"),
    list = el("top-scores"),
    grid = el("medals");
  chart.textContent = list.textContent = grid.textContent = "";
  if (!career.best.length) list.textContent = "Finish a flight to post your first score.";
  career.best.forEach((row, i) => {
    boardItem(
      list,
      "li",
      "#" +
        (i + 1) +
        "   " +
        row.score.toLocaleString() +
        " pts · " +
        flightTime(row.time) +
        (row.stage ? " · Level " + row.stage : " · Wave " + row.wave) +
        " · " +
        row.difficulty +
        (row.assisted ? " · Unfair" : ""),
      "score-row",
    );
  });
  if (!career.recent.length) chart.textContent = "Your last eight flights will appear here.";
  const maxTime = Math.max(1, ...career.recent.map((r) => r.time));
  const maxScore = Math.max(1, ...career.recent.map((r) => r.score));
  for (const row of career.recent) {
    const line = boardItem(chart, "div", "", "chart-row");
    boardItem(line, "span", flightTime(row.time), "duration");
    const bars = boardItem(line, "div", "", "bars");
    boardItem(bars, "i", "", "duration-bar").style.width = (100 * row.time) / maxTime + "%";
    boardItem(bars, "i", "", "score-bar").style.width = (100 * row.score) / maxScore + "%";
    boardItem(line, "span", row.score.toLocaleString(), "score-number");
  }
  for (const [name, description] of medals) {
    const earned = career.earned.includes(name);
    const card = boardItem(grid, "div", "", "medal " + (earned ? "earned" : ""));
    boardItem(card, "strong", (earned ? "★ " : "☆ ") + name, "");
    boardItem(card, "small", description, "");
  }
  el("record-note").textContent = storageAvailable
    ? "Saved in this browser · Each death records one attempt."
    : "Storage unavailable · Records last until you reload.";
  el("board").showModal();
}
function initBoard() {
  for (const id of ["ready-board", "report-board", "open-board"])
    el(id).addEventListener("click", showBoard);
  el("close-board").addEventListener("click", () => el("board").close());
}
