# ✈️ Skyline Flight

### Scramble, take off, and make every run count.

An offline, side-scrolling air-combat game. Fly through shifting weather, defend the skyline, rescue stranded pilots, and take on a new boss every third wave.

**No installs · No build step · No external game assets**

[▶ Play online](https://rupesh0402.github.io/skydive/) · [Run locally](#play-locally) · [Flight controls](#flight-controls)

---

## Your next sortie

- **Pick your aircraft.** Choose from six jets, each with its own strengths and tradeoffs.
- **Own the skies.** Battle changing enemy waves, ground armor, and multi-phase bosses.
- **Bring everyone home.** Rescue a parachuting pilot and land on a moving carrier to deliver them.
- **Call for backup.** Deploy a tank, summon a wingman, or request an airstrike.
- **Make it yours.** Draw a custom aircraft and mark its firing points in the built-in designer.
- **Chase your personal best.** Earn medals, climb the ranks, and review your recent flights.

> **Progress is saved in your browser.** Scores, medals, and rank are currently local to the browser you play in; they are not a shared online leaderboard.

## Play locally

Open [`plane-game.html`](plane-game.html) in a modern desktop browser. Choose **Start sortie** for Sunstrike on Normal, or visit the **Hangar** to change aircraft and difficulty. The **Designer** lets you sketch your own plane.

To publish the game on GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The included workflow deploys on pushes to `main`. Once Pages is enabled and the first deployment completes, use the **Play online** link above.

## Flight controls

| Input | Action |
| --- | --- |
| Arrow keys or drag | Fly |
| Hold **Space**, left click, touch, or **Fire** | Shoot |
| **Q** or right click | Ground strike |
| **A** | Airstrike |
| **T** | Tank support |
| **G** | Wingman |
| **P** | Pause or resume |
| **M** | Toggle fullscreen |
| **Esc** | Exit fullscreen, or pause/resume |
| **Enter** | Start, continue, or retry |

### A few tips before takeoff

Hover near a parachuting survivor until the rescue ring fills, then deliver them to a carrier for **1,000 points**. Landing on a carrier repairs and refuels your jet; press **↑** to take off. Watch for gusts, fog, and marked lightning lanes.

Bosses arrive every third wave. Checkpoints pause the action before each boss, and each sortie gives you **three retries**. A retry restores the checkpoint with a shield and brief protection.

**Unfair mode** is optional and starts OFF. Switch it on for infinite fuel, invincibility, rapid fire, gradual repair, a pickup magnet, black hole (**B**), boss freeze (**F**), and turbo (**Shift**). Unfair runs are labeled in your records.

## Choose your aircraft

| Aircraft | Good for | Tradeoff |
| --- | --- | --- |
| **Sunstrike** | Learning the controls | Balanced |
| **Blue Comet** | Dodging at top speed | Takes 15% more damage |
| **Nightfall** | Frequent bombing runs | Slower flight |
| **Redline** | Sustained cannon fire | Takes 25% more damage |
| **Ironclad** | Staying in the fight | Slowest; takes 35% less damage |
| **Solar Flare** | Quick ground attacks | Slowest cannon |

Choose **Easy**, **Normal**, or **Hard** in the Hangar. Easy reduces incoming damage by 40% and extends regular wave intervals by 35%; Hard increases damage by 40% and shortens intervals by 25%. Ground crashes end a sortie on every difficulty.

## Design a plane

Draw a right-facing aircraft in the **Designer**. The game detects silhouette tips as firing points automatically, or turn on **Mark guns** to place muzzles yourself. There is no muzzle-count limit. Your sketch stays available while you restart in the same page; reloading clears it.

## Your pilot record

Open **★** for your five highest scores, eight recent attempts, medals, and rank. Your best score sets your rank: **Newbie** (0), **Pilot** (1,000), **Ace** (3,000), **Captain** (7,500), **General** (15,000), or **Marshal** (30,000). Records use browser storage; clearing site data removes them.

## Run the tests

With Node.js 18 or newer, run:

```sh
node tests/run.cjs
```

See the [testing guide](docs/TESTING.md) for coverage and manual checks.

## Explore the code

1. Start with [`plane-game.html`](plane-game.html) for the interface and script load order. Classic scripts share one scope so the game works offline.
2. Follow [`src/main.js`](src/main.js) for the game loop, then [`src/core/game.js`](src/core/game.js) for simulation and update order.
3. Browse `src/gameplay/` for the world, combat, rescue, weather, checkpoints, and optional powers.
4. See [`src/core/fleet.js`](src/core/fleet.js) to add an aircraft. Copy an entry, give it a name and color, then tune its stats and outline.
5. Explore `src/rendering/` for the battlefield and aircraft art, `src/ui/` for the cockpit and dialogs, and `styles/` for presentation.
