# Skyline Flight — Combat Command

An offline, side-scrolling arcade air-combat game based on the original Skyline Flight. No build tools, server, network, or external game assets are required.

## Play

Open **plane-game.html** in a modern desktop browser (Chrome, Edge, Firefox, Safari). Select **Start sortie** to fly Sunstrike on Normal, **Hangar** to preview aircraft and set difficulty, or **Designer** to draw your own. Hangar pauses an active flight. Choosing **Start new sortie** resets the score. Close the hangar and press P to resume the previous flight.

## Host on GitHub Pages

The repository includes a GitHub Actions workflow that publishes the static game whenever you push to `main`. In your GitHub repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. After the workflow finishes, open the Pages URL shown in the workflow run; the root page launches the game. You can also play directly at `plane-game.html`.

| Control                                       | Action                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| Arrow keys / drag finger over the battlefield | Move aircraft                                                          |
| Hold left mouse / touch / Space / Fire button | Fire from every detected or marked muzzle                              |
| Q / right click / Ground strike               | Drop a bomb on ground armor (cooldown)                                 |
| A / Airstrike                                 | Call a three-bomb strike against visible ground armor (18 s cooldown)  |
| T / Tank support                              | Deploy friendly armor (18 s active, 23 s cooldown)                     |
| G / Wingman                                   | Call an escort (15 s active, 24 s cooldown)                            |
| P / Pause                                     | Pause or resume                                                        |
| M / Fullscreen                                | Toggle fullscreen, or fill the window if the browser blocks fullscreen |
| Esc                                           | Leave fullscreen, otherwise pause or resume outside dialogs            |
| Enter / Start sortie                          | Launch, continue at a checkpoint or retry after death                  |

Fly close to a parachuting survivor until the rescue ring fills, then land on a moving carrier to deliver the survivor and receive 1,000 points. A carrier restores fuel and hull while docked; press ↑ to take off. Friendly tanks and wingmen automatically select and attack nearby hostile units. Bosses appear every third wave, with three distinct phases; each boss changes its attack as its health falls. Distinct terrain silhouettes have collision shapes. Watch for gusts, fog and the marked lightning lanes.

**Unfair mode** is optional and defaults to OFF for a fair challenge. Toggle it to enable infinite fuel, invincibility, rapid fire, gradual repair, a pickup magnet, black hole (B), boss freeze (F), and faster flight while holding Shift. Turning it off removes its advantages, without discarding regular pickups.

## Support and checkpoints

**Auto support** starts enabled. A wingman responds to aircraft, while a tank and an airstrike respond to ground armor. Each cooldown counts down independently. Click **Auto support** to switch to manual buttons. A, T and G also work as shortcuts.

Every third wave brings a boss. A checkpoint aircraft pauses the action before the countdown. Review your progress and select **Continue**. A carrier enters with five seconds left. Descend onto the deck to repair and refuel, then press ↑ to launch.

**Fly again** restores the latest checkpoint, or the launch state before your first checkpoint. Each sortie has three retries in total. A retry restores the saved score, time and battlefield with a shield and brief protection. After death four, **Restart** starts at wave one. A fresh sortie or page reload clears checkpoints.

Waves draw aircraft in a shuffled order. Each death shortens the normal 12-second supply interval by 1 second on Easy, 1.5 on Normal or 2 on Hard, down to 4 seconds. Counts are separate per difficulty and reset on reload.

## Pilot record

Open **★** to view medals, the five highest scores and a chart of eight recent attempts. Each death posts a score and flight time. Replaying a checkpoint rolls back the flight clock along with the score. Unfair runs carry a label and count toward rank. Medals unlock at checkpoints and on death. The record uses local browser storage when available. Clearing site data removes it.

Your best score determines your rank. Newbie starts at 0, Pilot at 1,000, Ace at 3,000, Captain at 7,500, General at 15,000 and Marshal at 30,000.

## Picking an aircraft

| Aircraft    | Best for                            | Tradeoff              |
| ----------- | ----------------------------------- | --------------------- |
| Sunstrike   | Learning the controls               | Balanced stats        |
| Blue Comet  | Dodging fire at top speed           | Takes 15% more damage |
| Nightfall   | Frequent bombing runs               | Slower flight         |
| Redline     | Sustained cannon fire               | Takes 25% more damage |
| Ironclad    | Surviving hits with 35% less damage | Slowest aircraft      |
| Solar Flare | Quick attacks on ground targets     | Slowest cannon        |

Easy reduces incoming damage by 40% and extends regular wave intervals by 35%. Normal uses the original settings. Hard increases damage by 40% and shortens intervals by 25%. Armor and difficulty multiply before rounding. Ground crashes still end a sortie. Your selections carry over on restart until you reload.

## Plane designer

Draw a right-facing aircraft, using the ink selector and clear button. Separate silhouette tips on the right are detected automatically. To override the estimate, turn on **Mark guns** and click each muzzle; there is no muzzle-count limit. The sketch and muzzle selection persist when restarting within the current page. **Use default & fly** clears them. Reloading the page does not retain the sketch.

## Where to start reading

1. Open [plane-game.html](plane-game.html) to see the controls and script order. Classic scripts share one scope so the game works offline.
2. Follow [src/main.js](src/main.js). Each frame passes elapsed seconds to `update`, draws the scene, and periodically refreshes the instruments.
3. Read [src/core/game.js](src/core/game.js) for reset, movement, damage and the update order. The simulation splits long frames into steps of at most 25 milliseconds.
4. See [checkpoint snapshots](src/gameplay/checkpoints.js), [rank and medal rules](src/core/career.js) and [the achievement board](src/ui/board.js). Explore `src/gameplay/`. World objects live in `world.js`, weapons and waves in `combat.js`, rescue and weather in `features.js`, and optional powers in `unfair.js`.
5. Find the battlefield in `src/rendering/renderer.js` and the shared aircraft drawing in `src/rendering/jet.js`. The canvas uses a 900 × 500 coordinate system even in fullscreen.
6. Look in `src/ui/` for `controls.js`, `hangar.js`, `designer.js`, `hud.js` and `fullscreen.js`. Edit the cockpit in `styles/styles.css` and its compact layout in `styles/fullscreen.css`. The hangar cards, report and achievement board use `styles/mission.css`.

## First project — add an aircraft

Copy one entry in [src/core/fleet.js](src/core/fleet.js) to the end of the fleet array. Give it a new name and color. Try a speed of 380 and a gun delay of 0.3 seconds. Lower delays mean faster fire. Each pair of numbers in `outline` and `wing` is an x and y coordinate relative to the center. Positive x goes toward the nose and positive y goes down.

Reload the page and select the previous arrow in Hangar to preview the new entry. Launch it, check how it handles and run the tests.

## Tests

Run `node tests/run.cjs` from this folder with Node.js 18 or newer. See [the testing guide](docs/TESTING.md) for coverage and manual checks.
