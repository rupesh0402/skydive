# Testing Skyline Flight

Run `node tests/run.cjs` from the project root. The 40 tests run offline with a DOM and Canvas stub. If installed, `@napi-rs/canvas` enables real drawing and sketch pixel checks. The final output reports which mode ran.

The suite checks fullscreen events, keyboard and touch movement, hangar selection, difficulty, weapons, the designer, terrain, carriers, enemy waves, bosses, support, rescues, weather, pickups, unfair powers, seeded enemy order, support modes, adaptive drops, retry limits, saved scores and a seeded three-boss finale.

## Browser checks

- Open `plane-game.html`. Browse every jet in Hangar and launch one on Hard. Open Hangar again and close it without launching. Resume with P.
- Hold two arrows and Space together. Release the arrows to stop steering. Move the mouse and confirm it cannot steer. Descend onto a carrier, refuel and press ↑ to launch.
- Press M, check that the canvas fits and exit with Esc. Try touch steering and swipe across the support buttons on a narrow landscape screen.
- Draw a custom aircraft and mark two guns. Switch to a preset and return to Designer to verify the sketch survives.
- Compare Easy and Hard with the same aircraft. Check sound and difficulty during a boss fight.

- Compare Auto and Manual support with a tank in view. Press A twice and confirm the second strike waits for the cooldown.
- Compare canvas dimensions before and during cover orders. Watch the coastline and uninterrupted countdown, defeat the final boss, then verify the flyout, report, next level and hangar unlock after reload.
- Die four times without choosing a new sortie. Confirm that the first three retries restore the level start and the fourth starts over.
- Open ★ and check the score and time chart. Reload in the same browser and confirm saved medals remain if storage is enabled.

- Try a phone in both orientations. Confirm the stick stops on release, hold Fire while steering and check the portrait radar on a tall screen.
- Watch a boss approach. Buildings should scroll off the left edge. A single INS Vikrant should arrive from the right and fire on the boss before departing.
- Check the gold rings, the Precision pilot medal and temporary green parachute allies. Verify the separate SOS rescue still works.

- Keep Raptor in view until it calls a pursuit drone. The surviving fighters should withdraw before the escort mission.
- Check both escort outcomes. Press C or tap Take cover during each red warning, then repeat without covering Echo or bombing Bastion. Check the next boss's escorts.
- Follow the gold crosshair, bomb Bastion when it turns green and check that destroying its repair drone stops recovery.

- Start with a fresh browser profile. Place a fuel depot and workshop next to each other. Move one away to break the link, swap it back and reload. Check building levels, credits and mute state.
- Defeat a boss, equip its artifact in Base and launch a new sortie. Check the effect. Retry a level and confirm that repeated progress does not pay twice.
