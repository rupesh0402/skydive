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

Open [`plane-game.html`](plane-game.html) in a modern browser. Choose **Start sortie** for Sunstrike on Normal, or visit the **Hangar** to change aircraft and difficulty. The **Designer** lets you sketch your own plane.

To publish the game on GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The included workflow deploys on pushes to `main`. Once Pages is enabled and the first deployment completes, use the **Play online** link above.

## Flight controls

| Input | Action |
| --- | --- |
| Arrow keys, thumbstick or drag | Fly |
| Hold **Space**, left click, touch, or **Fire** | Shoot |
| **Q** or right click | Ground strike |
| **A** | Airstrike |
| **C** or **Take cover** | Protect Echo when the red warning appears |
| **T** | Tank support |
| **G** | Wingman |
| **P** | Pause or resume |
| **M** | Toggle fullscreen |
| **Esc** | Exit fullscreen, or pause/resume |
| **Enter** | Start, continue, or retry |

### Playing on a phone

Launching a sortie requests fullscreen and landscape orientation on supported touch devices. If the browser blocks fullscreen, the cockpit fills the available browser area. Rotate the phone for the widest flight view. Use the thumbstick and hold **Fire** with your other thumb, or drag directly on the battlefield to steer and shoot. The stick shares the keyboard's eight movement directions and stops when released. Tall portrait screens also show a route readout and radar.

### Lead a squad through each sector

1. **Air duel.** Raptor patrols the right side with escorts, tracks your altitude and calls in a pursuit drone at half health. Shoot down the ace before the timer runs out for a shield. Surviving enemies withdraw before the next mission.
2. **Escort Echo.** Three paratroopers drop in and cross toward a green flag. Press **C** or tap **Take cover** when the red warning appears. The squad stops, takes shelter and resumes moving after impact. Cover lasts up to 1.65 seconds and takes 2.7 seconds to recharge. An unprotected hit costs one soldier.
3. **Boss fight.** Save at least one soldier to earn 1,200 points plus 100 per survivor, 25 fuel and at least two shield charges. Losing Echo brings an extra enemy helicopter into the boss fight. All bosses bring an interceptor and summon reinforcements in phase two. Down the boss for 30 fuel and a four-second break.

**Countering Bastion.** Move away from the red targeting line before its three shells fire. Destroy the repair drone to stop it restoring two armor every four seconds. Move your aircraft until the gold bomb sight turns green, then press **Q** or tap **Ground strike**. Destroying Bastion stops its attacks on Echo. A regular airstrike helps soften it up.

Earn **Guardian** by extracting Echo and **Head hunter** by defeating two commanders in a flight. The checkpoint report tracks both goals.

### World tour

Fly past the Eiffel Tower, Great Wall, Taj Mahal, Petra, Colosseum, Machu Picchu, Chichén Itzá and Christ the Redeemer. These landmarks are distant scenery. The foreground buildings, including the radar station and glass hotel, are obstacles.

- Pass through a gold ring for 350 points and up to 15 fuel. Collect three in one sortie to earn the **Precision pilot** medal.
- Watch for Wasp pursuit drones, Hornet helicopters with three-shot volleys and Specter fighters that accelerate in bursts.
- Green parachutes identify Echo. The squad fires at nearby aircraft while advancing. Gold SOS parachutes mark survivors.
- A wingman stays for nine seconds and a tank for up to ten. Auto support sends one response at a time and reserves airstrikes for heavy armor. Manual support uses A, T and G.
- **INS Vikrant** sails in during the countdown, holds station for ten seconds and fires guided rounds at the boss. Land on its deck for fuel and repairs before it sails out.

### A few tips before takeoff

Hover near a parachuting survivor until the rescue ring fills, then deliver them to a carrier for **1,000 points**. Landing on a carrier repairs and refuels your jet; press **↑** to take off. Watch for gusts, fog, and marked lightning lanes.

Bosses arrive every third wave. Checkpoints pause the action before each boss, and each sortie gives you **three retries**. Checkpoints restore fuel to at least 30%. A retry restores the checkpoint with a shield and brief protection.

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

Choose **Easy**, **Normal**, or **Hard** in the Hangar. Easy reduces incoming damage by 40% and extends air duel intervals by 35%; Hard increases damage by 40% and shortens air duel intervals by 25%. Ground crashes end a sortie on every difficulty.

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


### Extending the tour

Add a stop to the list in [tour.js](src/rendering/tour.js). Its drawing function uses the landmark’s base as the origin. Negative y coordinates rise into the sky. To add an obstacle, pair a size and collision boxes with a drawing in [world.js](src/gameplay/world.js). Keep changes to ally behavior in [reinforcements.js](src/gameplay/reinforcements.js) and drawing in [units.js](src/rendering/units.js).


### Changing the missions

[Encounter rules](src/gameplay/encounters.js) control movement, cover timing, reinforcements and rewards. [Encounter graphics](src/rendering/encounters.js) draw the targeting indicators, crossing and commander health bars. Change the rules first, then check that the visual warning still matches the time players have to react.
