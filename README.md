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

Turf the Planet has its own screen: `js/ring.js` and `ring.css` dress the shell's buttons as a ring of grass that opens into a plain list of upgrades and people to hire. Everything is scoped to `body.ring`, so the other games keep the plain one. A new shop item appears in the list by itself with a stand-in picture. To finish it, add a drawing to `ART`, a short line to `WHAT` (or give the item its own `what`), and its id to `PEOPLE` if it is a hire. `node test/ring.js phone` runs one part of that test.

Everything about getting around is in one window, Go somewhere (M): Your people (jump to anyone you hired), places nearby, your towns, a search for any of them, Back where you were (B), and Home spots: up to three places the player pays for once, names, and can always return to. Spots are kept in the save as `s.spots` and nowhere else. If a game has `locked()` and it returns a sentence, other jumps inside a town say that sentence instead; home spots still work.

Keys (`keys()` in `js/ring.js`, C in the game): WASD walks, Shift runs, Space hops, right-drag or Q and E turn the view, Tab opens the upgrades, M rises to a map of your green and back (`atlas()` in `js/walk.js`), J goes somewhere, F keeps going by itself, H calls the crew, V switches view, G swaps grass and real ground, B goes back. A new key goes in that list too, and in `KEYS` in `js/playtest.js`.

Press P in Turf the Planet, or pick Show stats in its list, to see how it is running (`js/stats.js`). It always keeps the last 30 bad moments in the browser: slow frames, picture size changes, and tears the player marks with T. Copy report puts all of it on the clipboard. Nothing is sent anywhere.

## Playtests

**Start playtest** at the bottom right records a sitting (`js/playtest.js`). **Add a note** (N) pauses the game and takes a picture. **End session** keeps a report in the browser, where it can be read from the open tab (`Playtest.reports()`, `Playtest.report(id)`, `Playtest.picture(id, 'p3')`); "Save a file too" puts it in Downloads as one HTML file. The last three are kept, 3 MB of pictures each at most, in a database apart from the saves. A report has notes, purchases, a line a minute, which menus were used, errors, pictures, and maps from above. Every line and picture has the local date and time, and the screen shows the same clock while recording, so a screen video can be matched to it. It also watches the helpers once a second and writes down who stopped, paced, bunched up, fell behind, jumped, stood in a wall or left gaps, where, and what they were trying to do, with a small map of that spot.

A recording lives in the browser's own database until it is ended, so it survives updates and reloads. It never touches the save and is never sent anywhere. Reports say where somebody played, so never commit one. `node tools/read-playtest.js report.html outdir` prints the text and unpacks the pictures. `Playtest.text()` in the console gives the text so far.

## Feedback loop

1. Play a game and press **Rate it**. The note is stored with playtime and upgrades bought.
   A play log (buys, waits, where you stopped) is also saved for each sitting in the `plays` collection.
2. Notes get copied into `FEEDBACK.md` with what changed because of them.
3. The bot replays the changed games so pacing changes are measured, not guessed.
4. A new build goes out and the loop starts again.

## Releasing

Bump `BUILD` in `js/shell.js`, `version.json`, and every `?v=` in `index.html`, and add the new version on top of `notes.json`, one plain line for each thing a player would notice. That list is what What's new shows. Open games check `version.json` once a minute and offer the update.

## Tests

Needs Playwright with Chromium. Set `NODE_PATH=$(npm root -g)` if it is installed globally, and create `/tmp/shots` (or set `SHOTS`).

- `node test/bot.js dog` plays one game at high speed and prints progress. Run games in parallel to save time.
- `node test/cheese.js` checks the buried story, camps and old saves.
- `node test/walk.js` checks walking, laying, saving and finishing towns.
- `node test/grass.js` proves no laid square is ever lost. Run it on every release, with `node test/calm.js`, which proves nothing flashes.
- `node test/flash.js strip` (or `wall0`, `wall1`, `wall1:walk` and so on) films the picture and fails if it changes too fast. Part names are in the file; `:walk` films Turf the Planet. Run it on every release.
- `node test/playtest.js` checks the recorder: helpers made to misbehave are caught, the save is untouched, and private names stay out.
- `node test/pause.js` pauses with Esc and checks that nothing moves, and that the options stick.
- `node test/menu.js` switches between the big games through the main menu and checks that both saves stay the same.
- `node test/ring.js` clicks every button on the grass ring at four screen sizes.
- `node test/reach.js` checks how much of the county, state and country is green, and that the Progress menu lists it right and fits on every screen. `node test/reach.js live` (needs the network) checks real counties against the Census Bureau.
- `node test/planet.js` checks planting, dragging and saves on the 3D Earth.
- `node test/lawn.js` checks pulling, helpers and old saves on the flat lawn.
- `node test/ui.js` checks feedback, saves, music and a phone screen.
- `node test/room.js` checks that a full browser never costs any grass: old copies make room, and updating stops if the game can't be saved.
- `node test/music.js` checks that no piece in Turf the Planet has sour or minor chords, and that one game's music never hangs on into the next.
- `node test/wake.js` checks buildings lighting up in stages, and `node test/crew.js` watches every kind of helper work.

- `node test/far.js` checks that a small lawn can be picked out from high up, that the marks come only from laid squares, and that zooming never makes them jump.
- `node test/save.js` checks that long games fit in the browser with every square, coin and person in place, also when storage is full.
- `node test/away.js` checks work done while the game is closed (half speed, eight hours at most, never twice) and that big lawns survive a save with every square in place.
- `node test/pace.js` checks starting grass anywhere, jogging, big equipment, water, and small saves for big lawns.
- `node test/sky.js` checks the sun, moon, planets and stars against an astronomy library, the weather, and that the light only ever fades.
- `node test/idle.js` checks that no kind of helper stands around, heaps up or gets stuck, in the open and in the middle of a finished lawn. `node test/tags.js` checks that tagalongs spread out, and that they stay in their town.
- `node test/hires.js` checks the road roller and the tagalong (they lay grass, never teleport, never stand in a wall) and that getting dropped off inside a town has to be earned first.
- `node test/still.js` checks `js/still.js`: its own save, and that light only fades there too. That file explains itself at the top. Spoilers.
- `node test/night.js` checks `js/night.js`, an optional try-out inside that game with its own save, `slop.night`. Spoilers.
- `node test/steady.js` checks that the picture never jumps while you walk, the camera never enters a wall when you turn, looking up, and that no tree stands in a street.
- `node test/sights.js` (needs the network) climbs the Capitol stairs, walks under the art museum, and lays grass on goose island and through a flower bed.
- `node test/maps.js` (needs the network) checks real towns: every square kept, streets that line up, and play without a connection. Add `glenwood`, `denver`, `slow`, `landmarks`, `names`, `parks`, `blocks`, `flats`, `hills`, `slopes`, `places`, `famous`, `shows`, `grand`, `quarter`, `find`, `bridges`, `fields`, `standing`, `still` or `world` to run one part.

## Real maps anywhere

`js/tiles.js` reads Overture Maps' public PMTiles files straight from the browser with byte-range requests: no key, no server, no build step. It runs as a worker, cuts the data into 1,024 ft tiles in feet from the town's origin, and keeps what it fetched in the browser. Overture deletes releases after 60 days, so it looks up the newest one. `js/real.js` keeps the tiles around the player and draws them. Denver's middle (`js/denver.js`) ships with the game, so it works at once and offline. Opened as a file, the game doesn't fetch maps unless the address has `?live`.

Landmarks come from the same data: buildings mapped in 3D (stadiums, stations, the Eiffel Tower) are drawn from their real parts, and statues, fountains and towers are simple shapes where the real ones stand. Ground under and around them can be walked on but not turfed (`bare`). `map.near(x, z, r)` lists the buildings by a point.

`js/sights.js` draws a few Denver places by hand on their real footprints (the Capitol, the art museum, Civic Center, Wizard's Chest, Washington Park, the Ritchie Center, the Carvana tower), and gives parking garages their decks in any town. `LIST` in it matches a building by where it stands. Stairs lift only the drawing (`Land.deck`); squares stay flat x and z.

`js/parks.js` is 86 famous parks you can travel to by name, like a town. `tools/parks.txt` is the list to edit, and `node tools/make-parks.js` checks each spot against the real map and adds up the park's land, lakes left out. A park's lat and lon are its key in every save, so a released one never moves. You come down 84 feet or more from any wall, facing the tallest cliff or deepest drop. `test/maps.js parks` checks them.

`js/famous.js` is about 100 sights people travel to see, each at the spot the map gives it. `tools/famous.txt` is the list to edit; `node tools/make-famous.js` looks every one up again and leaves out what the map doesn't have. It decides three things: a first visit starts beside the best sight when the famous part of town is far from its middle (Las Vegas; `famousStart`), the gold dots around the compass, and what comes first under Places around here. A town somebody already started keeps its origin. Each town gives one free ride to a named place (`s.rode`), before Rides around town is bought.

Outside Denver, `WORLD1` and `SMALL` in `js/sights.js` list hand-drawn sights by latitude and longitude (the Strat, the Welcome sign, the Lincoln Memorial, the Washington Monument, St. Louis Cathedral). The big ones live in `js/grand.js`: the Eiffel Towers in Paris and Las Vegas (one drawing, two sizes), the Bellagio with its lake village, and Fremont Street's canopy, each inside a triangle budget that `test/maps.js grand` checks. `js/shows.js` runs the Fountains of Bellagio and the Luxor's beam, slow enough that nothing flashes, and still under reduced motion.

Names stand in the world, never on the screen (`js/names.js`): street signs at the main corners and lettering on key places. `corners` in `js/tiles.js` finds where named streets really meet; `keys` ranks buildings by size and by how public they are, keeps at most three within 450 feet, and names a big unnamed store or hotel from Overture's places file. Lettering is plain type, no logos. The one line on screen is `#where`, beside the compass: `where()` on the game gives the street and the neighborhood, park or best known thing nearby.

What a building is comes from `uses` in `js/tiles.js`: the map's own label first, then the land it stands on, the businesses inside it, and its neighbors. That decides its front in `js/fronts.js`: balconies and an entry for flats, awnings for shops, a glass showroom for car dealers, loading doors for warehouses. `grounds` works out the space between the curb and the door: curbs, stalls and parked cars in paved lots, plus sidewalks, garage drives, yard trees and fences where the map has none. Sidewalks and drives it adds are code 14, which counts as open ground, so where you can walk or turf never changes. Everything between the curbs belongs to the road painting, not to these. The big shapes (glass, sign bands, doors) are always drawn; posts, balconies, awnings and fence boards fade in between 420 and 320 feet from you (`NEAR`), and `clear` in `js/real.js` keeps guessed things off the landmarks.

Movie theaters are told by their names, since the map calls most of them shops, and get a tall lobby, poster cases and their name (`film` in `js/fronts.js`). A casino is never drawn as flats. The fronts along Fremont Street are drawn by hand in `js/fremont.js`, on the walls the map gives. Cars are in `js/cars.js`: four bodies, each in three versions from close up to far off, whose windows, lamps and seams are worked out in the shader.

Apartments are mostly unlabeled on the map. `homesteads` in `js/tiles.js` finds them: a group of large, alike buildings round shared parking, with no shops inside, often with long thin carports beside them. They share a `set`, which gives them one style, and their floors come from the usual height of the buildings like them, because single heights on the map are noisy. `MapTiles.bays` splits each wall into 12 foot bays (windows, a balcony, an open stair, or nothing where the wall is hidden), and `js/flats.js` draws them, with pitched or flat roofs by climate and size. `grounds` uses the same bays to lay a walk to each stair. The floors, stairs and balconies are good guesses, not records of the real building. `raise` in `js/real.js` works on a tile for a few milliseconds a frame, so a big complex never holds up the picture.

Most houses are unlabeled too, big ones included. A blank building by a side street, among others like it and with nobody trading there, is a house (`blank`), and several of a size round a lot are condos or lodges (`lotted`).

What the map calls only a `roof` or a `shelter` has use `open`: `shelter` in `js/real.js` puts it on posts, small ones as a `pavilion` and train halls, platforms and gas stations as a `canopy`. The ground under every one is code 14, which can be walked on and turfed. Keep it so: people have grass there. A building that is all below the street (`level` under 0) shows only the parts that come up, in glass (`sunk`). The slice of Denver that ships with the game lists its own at the end of `js/denver.js`; `tools/make-denver.py` would drop that, so put it back after a new bake.

Laid squares are saved per 32 by 32 block. Finished blocks are a list (`all`), others are run lengths, and once more than 8 blocks are part done they go in `z`, which stores only where a guess from the neighboring squares is wrong. `Turf.plain` reads every format and `Turf.old` turns `z` back into the older one. Nobody Home reads only the very first format, so its one-time copy goes through `Turf.first`. `s.seen` is the last moment the game ran; time since then, past a minute, is credited to the crews.

A town's origin (`map` in its save) is where every laid square is measured from. Never change it.

How much of the county, state and country is green comes from `js/reach.js`. `Reach.levels(game)` gives `{ kind, name, laid, land }` for each, summed over every town laid in, so later goals can use it. Country and state sizes are in `js/lands.js`, made by `tools/make-lands.py`; a county is looked up on the live map and kept in the save (`inCounty`, `counties`). `Reach.tree(game, open)` nests the same sums from the planet through continents and their parts (`PARTS`, the United Nations' grouping) down to towns; the Progress menu (`progress` in `js/ring.js`) shows it, one place at a time, most done first. A town counts toward the county its middle is in. Grass that tagalongs lay between towns is split by the real borders its line crosses (`holds` in `js/tiles.js`) and remembered in `roads`. Regions outside the United States leave out only the bigger lakes, so lake country such as Ontario reads up to about 7% too large.

### The lie of the land

`js/land.js` lifts everything in a real town to its real height: the ground, houses, grass, people and mountains. The game itself stays flat. A square is still an x and a z, so nothing laid can move, and only the drawing goes up and down. The person is drawn at height 0 and the world shifts around them.

Heights come from the same free elevation pictures as before, on three grids: 32 feet between points near you, 128 feet for six miles each way, 1,536 feet out to 74 miles. The pictures are unpacked by hand (`heights` in `js/tiles.js`), because Brave and some other browsers change the pixels a page reads back. Every built-in three.js material made while a town is showing gets the lift by itself. Give things their x and z and leave y at the ground. `plan.map.height(x, z)` gives feet above the town's first square.

Beyond the streets around you, the town is one picture nine miles wide (`wide` in `js/tiles.js`) plus the bigger buildings as plain blocks. `plan.map.places()` lists named places, and `plan.map.water` is the lake and river area inside the town line.

Every loader keeps the heights it asked for (`rise(z).load` hands back its own copy), and a missing height is `null`, never zero: sea level is a mile down in Denver. `node test/maps.js pit` checks it with a slow, uneven connection.

The ground sheet is a set of grids inside each other (`sheet` in `js/land.js`), each twice as coarse as the last. Their corners sit on fixed spots of the world, 4 feet apart near you, and only move on by whole steps, so a hill keeps its shape while you walk past it. `lPin` in the shader finds the spot, and blends each grid into the next so there is no seam. `node test/maps.js still` measures it.

### Bridges, underpasses and lanes

Only bridges the map really has. `dig` in `js/tiles.js` works out, per tile, how deep creeks and dipping streets go, how high each bridge runs and what is underneath (`t.K`), and evens out fast roads so they don't follow every dip in the ground data. `js/spans.js` draws it and adds to each map:

- `off(x, z)` and `deep(x, z)`: feet from the lie of the land to the top surface and to the ground under a bridge. `beneath(x, z)`: what is under a bridge there, or -1. `map.height` already includes bridges.
- `lanes(x, z, r)`: spots down the middle of motorway and trunk lanes, as [x, z, heading, height].

Where a bridge starts or ends on the ground it leans the way the ground there leans (`lean`), so the two meet without a step. The height picture the shaders read holds real heights, not feet above the land: a bridge is smooth, the slope under it isn't.

Nothing stands on a bridge that would hang in the air: `unhang` in `js/tiles.js` drops trees, lamps, curbs, fences and cars there, and `spanned` takes out the outlines that are really skywalks and lowers buildings under a road deck.

### Buildings and names

`settle` in `js/tiles.js` tidies the building outlines before anything else reads them: a second outline of the same building goes, and a height too low for its kind is raised to the least that kind has (`LEAST`). Where a name is written in letters most players can't read and the map has an English or Latin spelling, names read `English · own name` (joined by `DOT`). Greek and Cyrillic names with no such spelling in the map are spelled out letter by letter (`spell`). A save must keep only the part after the dot, because the English spelling can change between map releases; `own` in `js/streets.js` does that.

### Fields, playgrounds and graves

`playing` in `js/tiles.js` finds sports fields, playgrounds, dog parks, benches, stairs and cemeteries in the map and lays them out (`t.fields`); `js/fields.js` draws them. The map gives the outline and the sport. The size of the markings follows the real rules of the sport, and what stands on a playground is a general guess. Everything can be turfed except gravestones, which are marked like monuments. Which kind of stone stands in a cemetery goes by region, and where each one stands is a guess, because the map only has the outline. The part of Denver that ships with the game gets its fields, benches and stairs from the live map (`plays`), a tile at a time. `node test/maps.js fields` checks it.

Skate parks are bare concrete with ramps, boxes and rails (the map has the outline, the layout is a guess), and hockey rinks get boards, goals and lines. Buildings the map calls `shelter` or `roof` are a roof on posts with open ground underneath (`use: 'open'`, `pavilion` in `js/real.js`): picnic pavilions and gas station canopies. A small nameless building inside a park is a shed or restroom, never a house. From afar only mapped woods look green, because a green lawn nobody laid looked like turf. `node test/maps.js parks` checks these in ten places.

Parking lots, sports fields, the ground under big buildings and water are leveled before anything stands on them (`level` in `grader`, `js/tiles.js`): the height pictures drape them over every bump. No spot moves more than 12 feet, and every piece is worked out the same from both sides of a tile edge, so there are no steps. Water (`wz` in the ground shader, `js/walk.js`) holds the sky and ripples slowly; its sheen is soft on purpose, because sparks would flicker, and it stands still with reduced motion. `node test/maps.js level` checks the leveling and the store signs.

Big stores have large letters on the side their parking is on (`store` in `js/names.js`). Well known stores that share a building each get a sign over their own part of the wall (`stalls` in `keys`), up to four.

Some places are marked in their parking lot, not on their building. `keys` in `js/tiles.js` gives such a name to the nearest big nameless building within 130 feet, only if no other building is nearly as close and nobody else is marked inside. Gyms and clubs name a building only where no shop does.

A square on a bridge is the same square it always was. The one under it is kept apart in the save as `low`, counts the same. Helpers work on whichever level they are on (`o.low`, `eye` in `js/walk.js`) and change levels only where the two meet; the side of a bridge is a drop. People carry their whole height themselves (`Land.solo`), so a slope or a bridge edge never bends them. The map has no lane counts, so lanes are judged from the kind of road. Ground code 14 is concrete the map leaves out (a narrow median here, a sidewalk or garage drive in `grounds`), 15 the verge beside fast roads.

## The sky

`js/sky.js` works out where the sun, moon, five planets and 5,044 stars (`js/stars.js`, made by `tools/make-stars.js`) are over the town right now, and asks Open-Meteo for the weather there every 20 minutes. It hands one light to everything: `Heavens.kit(T3)` holds the uniforms the ground and buildings read (`sd` where the light comes from, `sc` its color, `am` the light of the whole sky, `snow`, `wet`, `night`). Don't type a light direction into a shader. Building shadows are drawn into one 4,096 ft picture and redrawn only when the light has moved.

Nothing here may flash: no lightning, and every change fades. "Real sky" in the menu holds the sun at mid morning for anyone who would rather not play in the dark. For pictures, `SLOP.cur.sky()` takes `clock` (a time in ms) and `force` (weather), then `snap()`.

## Credits

Weather is from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, free for non-commercial use). Stars and the Milky Way are from [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3).

Town names and places are from [GeoNames](https://www.geonames.org) (CC BY 4.0) through `all-the-cities`; `tools/make-towns.js` rebuilds `js/towns.js`. That list keeps one town per patch of globe, so the search box adds 214,000 more from `js/more/`, one file per first letter, fetched when somebody types it (`tools/make-more-towns.js`), and the hamlets on the map around you (`MapTiles.work.hamlets`). A town picked that way is written into the save as `more`. `js/towns.js` must not change: saves and town spots depend on it.
Map data is Natural Earth (public domain) through the `world-atlas` and `sane-topojson` packages. `tools/make-world.js` and `tools/make-water.js` rebuild `js/world.js` and `js/water.js`. The 3D uses three.js r160 (MIT). Music and sprites are generated in code.

Denver (`js/denver.js`, built by `tools/make-denver.py`): streets, buildings, trees and the city line are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, through [Overture Maps](https://overturemaps.org). Mountains come from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Everywhere else comes live from the same two sources, with land cover from ESA WorldCover 2021 (CC BY 4.0) through Overture. Ground and wall photos (`js/tex.js`, built by `tools/make-textures.py`) are from [Poly Haven](https://polyhaven.com), CC0.
