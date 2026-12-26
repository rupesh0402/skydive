# Testing Skyline Flight

Run `node tests/run.cjs` from the project root. The 20 tests run offline with a DOM and Canvas stub. If installed, `@napi-rs/canvas` enables real drawing and sketch pixel checks. The final output reports which mode ran.

The suite checks fullscreen events, keyboard and touch movement, hangar selection, difficulty, weapons, the designer, terrain, carriers, enemy waves, bosses, support, rescues, weather, pickups, unfair powers and a seeded 180-second flight.

## Browser checks

- Open `plane-game.html`. Browse every jet in Hangar and launch one on Hard. Open Hangar again and close it without launching. Resume with P.
- Hold two arrows and Space together. Release the arrows to stop steering. Move the mouse and confirm it cannot steer. Descend onto a carrier, refuel and press ↑ to launch.
- Press M, check that the canvas fits and exit with Esc. Try touch steering and swipe across the support buttons on a narrow landscape screen.
- Draw a custom aircraft and mark two guns. Switch to a preset and return to Designer to verify the sketch survives.
- Compare Easy and Hard with the same aircraft. Check sound and difficulty during a boss fight.
