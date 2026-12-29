# Brain Slop

Cute, dumb incremental games. The main one is **Turf the Planet**; the rest are the sketches it grew out of. Open `index.html` in a browser; there is no build step.

| Game | The itch | File |
| --- | --- | --- |
| **Turf the Planet** | One person lays sod a square foot at a time on an Earth at its real size, from town to town. | `js/walk.js` |
| Nobody Home | Turf the Planet 0.0.5, frozen on purpose. Don't change it. | `js/empty.js` |
| Seed the Planet | The first 3D Earth: 114,425 patches, real lakes and rivers, seeds that spread in chains. | `js/planet.js` |
| One Million Crumbs | Mice bounce around a cheese of exactly 1,000,000 crumbs. One is golden. | `js/cheese.js` |
| Good Boy Digs a Hole | A dog digs down, naps, and trades what he finds. Something is at the bottom. | `js/dog.js` |
| Pop Goes Everything | Tap one kernel and start a chain reaction. | `js/popcorn.js` |
| Lawn, the Whole Planet | Grass over real coastlines and borders, from one square foot up. | `js/lawn.js` |

Turf the Planet has its own screen: `js/ring.js` and `ring.css` dress the shell's buttons as a ring of grass that opens into a wheel. Everything is scoped to `body.ring`, so the other games keep the plain one. A new shop item appears in the wheel by itself; add a drawing for it to `ART`.

## Feedback loop

1. Play a game and press **Rate it**. The note is stored with playtime and upgrades bought.
   A play log (buys, waits, where you stopped) is also saved for each sitting in the `plays` collection.
2. Notes get copied into `FEEDBACK.md` with what changed because of them.
3. The bot replays the changed games so pacing changes are measured, not guessed.
4. A new build goes out and the loop starts again.

## Releasing

Bump `BUILD` in `js/shell.js`, `version.json`, and every `?v=` in `index.html`. Open games check `version.json` once a minute and offer the update.

## Tests

Needs Playwright with Chromium. Set `NODE_PATH=$(npm root -g)` if it is installed globally, and create `/tmp/shots` (or set `SHOTS`).

- `node test/bot.js dog` plays one game at high speed and prints progress. Run games in parallel to save time.
- `node test/cheese.js` checks the buried story, camps and old saves.
- `node test/walk.js` checks walking, laying, saving and finishing towns.
- `node test/grass.js` proves no laid square is ever lost. Run it on every release, with `node test/calm.js`, which proves nothing flashes.
- `node test/ring.js` clicks every button on the grass ring at four screen sizes.
- `node test/planet.js` checks planting, dragging and saves on the 3D Earth.
- `node test/lawn.js` checks pulling, helpers and old saves on the flat lawn.
- `node test/ui.js` checks feedback, saves, music and a phone screen.

## Credits

Town names and places are from [GeoNames](https://www.geonames.org) (CC BY 4.0) through `all-the-cities`; `tools/make-towns.js` rebuilds `js/towns.js`.
Map data is Natural Earth (public domain) through the `world-atlas` and `sane-topojson` packages. `tools/make-world.js` and `tools/make-water.js` rebuild `js/world.js` and `js/water.js`. The 3D uses three.js r160 (MIT). Music and sprites are generated in code.

Denver (`js/denver.js`, built by `tools/make-denver.py`): streets, buildings, trees and the city line are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, through [Overture Maps](https://overturemaps.org). Mountains come from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Ground and wall photos (`js/tex.js`, built by `tools/make-textures.py`) are from [Poly Haven](https://polyhaven.com), CC0.
