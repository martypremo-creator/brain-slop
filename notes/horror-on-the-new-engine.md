# The horror game on today's engine: handoff notes

Spoilers for the horror game below.

State: a first draft of one new file, `js/still.js`. It passes a syntax check and nothing more. It is not loaded by `index.html`, not wired into `js/walk.js`, and has never been run. `js/empty.js` (Nobody Home, frozen 0.0.5) and Turf the Planet are untouched. Everything below comes from reading the code, not from playing it.

## The short way in

`js/walk.js` grew out of the same code as Nobody Home, and most of the horror is still in it behind `const SCARY = false`: withering strips, the giant chair, the lone chair, the figure in the distance, doors and the five places behind them, the slow dimming. The plan was to make `SCARY` a third argument of `GAMES.walk.make(sv, api, DARK)` and register a second game that passes true, with its own save key.

## Carry over

Real maps and hills, bridges and underpasses, still cars, landmarks, street signs, home spots, starting grass anywhere, jogging, the camera fixes, the grass ring screen in duller colors, real stars, moon and weather. Hold the clock a little after sundown (`heavens.clock`); `Still.dusk` finds that minute for a place.

## Leave out

Crews and every other hire, flowers and shrubs, trees leafing out, air that clears as you turf, the sunny music and birds, the "somebody's home" and "flowers out front" lines, Vegas lights.

## Traps

- `hung()` refuses doors in any town with a real map, so there are none there now. Turning them on needs checking first: the way out is always at (.5, .5), which can be inside a real building. Use `plan.map.free` for it, and add a way out if someone gets stuck.
- Inside a door `Land.step` gets no map, so the ground goes flat. Buildings carry their own base height; check that they don't float.
- After dark, `js/real.js` lights a few random windows in every town (three `step(..., id)` terms in the wall shader), and `BRIGHT` cities light their big buildings. Both spoil "nobody home".
- `Ring.start` and `Stats.start` in `js/shell.js` run only for the id `walk`.
- `M.turf` makes trees leaf out; `fresh` clears the sky; `porches()` draws the flowers.
- `mend()` in `js/walk.js` reads the save `slop.empty`. Never write to that save or change `js/empty.js`, or the town data both games read (`js/towns.js`).
- The withering strips lower `s.laid`. That is from the original, but the main game's rule is that no laid square is ever lost.
- Large things move with the hills, so the giant chair needs `frustumCulled = false`.
- The lines in `js/walk.js` are very long and other branches change them, so keep edits there small.
- Nothing may flash. `test/calm.js` has a list of games: add the new one, and run `test/grass.js` to show the main game is unchanged.

## Ideas in the draft

Lights you woke fade out as you come to the door and return once you leave. Now and then one comes on where you have never been. Footsteps stop a moment after yours. Things move only while you look away. Wind that drops.
