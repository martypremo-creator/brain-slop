# Feedback log

Newest first. Each entry: build, game, what was said, what changed.

## Next

- "me and my little trolly just feel so small to this brigade behind me": what you pull grows with every second level of Bigger stack, from the little cart to a garden wagon, a flatbed and a long trailer with pallets. It hitches behind the roller. Only the picture changes. test/tow.js.

## 0.0.101

- The notice for one finished block said the whole street was finished, and each reload forgot which streets it had named, so 16th Street finished again and again. Only a street's first block is told now, and it says it is a block (done in js/walk.js, test/streets.js) (0.0.101).

## 0.0.100

- On a slow computer the picture is drawn smaller a step at a time, and each step softened every detail in one frame (4.4 of 255 per dot). The last picture now fades out over it (pace in js/walk.js, soften in test/flash.js) (0.0.100).
- Far trees get their size again every 15 feet you move, not every 40 (walk in js/real.js) (0.0.100).

## 0.0.99

- In steep towns the far ground was drawn from points too far apart, up to 25 feet off within 1,000 feet at Red Rocks, and slid into place as you came closer. Those towns get a finer sheet of ground (steep and bends in js/land.js, test/hills.js) (0.0.99).

## 0.0.98

- Arriving somewhere before its map had loaded, over half the picture changed in one frame when the real town took the stand-in's place, and again when its buildings stood up. The last picture now stays on top and fades out over 1.8 seconds (melt in js/walk.js) (0.0.98).
- For up to sixteen frames after a jump the ground picture still held the last place, so its shade lay on the new ground and vanished in one frame. Pieces that belong elsewhere now stay plain dirt until theirs arrives (put in js/real.js, step in js/spans.js) (0.0.98).

## 0.0.97

- Each change of town left about 1.7 MB of old ground pictures on the graphics card. They are let go now (step in js/land.js, js/still.js) (0.0.97).

## 0.0.96

- Zoomed out past 140 feet the camera ignored buildings, so turning swept it through towers and flashed badly. Above 50 feet it now climbs until nothing stands in between, keeps up to 70 feet off tall walls, and follows the wheel at a limited speed (rises and aloof in js/walk.js, js/ride.js, test/high.js). A waking building glows less while the view rushes past, and the ground's shade fades out instead of switching off (0.0.96).

## 0.0.95

- A bridge crossing the edge of a map tile comes in two overlapping pieces under one name, and only the first was kept. Both are now cut at the edge and meet (cutUp in js/tiles.js, test/tokyo.js) (0.0.95).

## 0.0.94

- A second set of saves for another player in the same browser. It reads and writes only its own keys, and always leaves the first one room to grow (js/who.js, test/two.js) (0.0.94).

## 0.0.93

- Trim lying exactly on a wall lost to it by turns: polygonOffset does nothing with the depth picture this game uses. It is now always drawn over the wall (Land.over, test/over.js) (0.0.93).

## 0.0.92

- High roads made of several map pieces dipped to the ground where two pieces met. They stay up now, in every town. Station passages no longer cut an open trench into the street (0.0.92).
- The ride-on roller turns away by itself when both sides are against a wall (0.0.92).

## 0.0.91

- Buildings mapped in pieces, like the Daniels and Fisher Tower, drew up to three walls in exactly the same place, about 120,000 sq ft of them around 16th Street. Now none, and in midtown New York 380,000 went down to about 100. What is solid, and every square of grass, is unchanged (0.0.91). test/flush.js counts them in Denver and New York.

## 0.0.90

- Where a bridge meets the ground, walking onto it from the side lifted you up to six feet almost at once. Now it takes about half a second (0.0.90).

## 0.0.89

- A second copy of the two big saves goes into the browser's larger store, is read back and compared. Nothing opens from it yet, and the pause window says whether it matches (0.0.89).
- Progress is in one place, under the town's name (0.0.89).

## 0.0.88

- Trees more than 520 ft away used to vanish at once, leaves and all. Now they stay to about 1,000 ft in a simpler form, and the last ones shrink into the distance (0.0.88).

## 0.0.87

- A switch in the pause window turns off the big numbers over the grass when you lay it by hand. On until you switch it (0.0.87).

## 0.0.86

- The ride-on roller stands on four points now, both back wheels and both ends of the roll, and leans with them. On a bank by the river the roll used to sink into the slope (0.0.86).

## 0.0.85.1

- PR 20 joined. Fast rides with Tagalongs no longer count as a jump in playtest reports.

## 0.0.85

- open() in js/shell.js used to start fresh, and save over it, when a save was there but unreadable or empty inside. Now it stays shut (test/torn.js).
- Land.glow: how bright things right by the camera may be at night, set per game.

## 0.0.84

- js/land.js: at night the closer a thing is to the camera, the less it may shine (lNight, gone by 70 ft). Biggest step at 17th and Curtis by night: 33.7 before, 7.1 after.
- js/real.js: each building in the far-off view steps aside once its own ground is up closer. Pale walls are held darker at night (found by Nobody Home).
- test/flash.js: AT= films Turf at any hour. Night was never filmed before.

## 0.0.83

- Squeezed on the roller, the camera keeps up to 26 ft instead of 11 (js/walk.js). Biggest brightness step on Alameda: 14.2 before, 3.8 after.
- skirt() in js/real.js no longer measures a big building again at every step while a piece of map is missing. Found by Nobody Home.

## 0.0.82.1

- PR 19 joined.

## 0.0.82

- Map pieces overlap by a strip, and a building on the seam was built from both. Each piece now draws only its own side (owned and trim in js/tiles.js). Downtown Denver went from 18 doubled buildings to 0.
- Buildings mapped in parts that stand on another one no longer share its walls (settle).
- The opening in roofs over your head has a soft edge and moves slowly.
- test/flash.js films downtown (down0, down1) and the roller (drive0, drive1).

## 0.0.81.1

- PR 18 joined: the notice under the Tagalong button sits lower.

## 0.0.81

- Anything the camera is about to pass through fades over its last few feet (lThin in js/land.js). Walls stay.
- Wall kinds are stored in exactly the steps the shader rounds to, and one exact comparison is gone, so a graphics card can't pick differently dot by dot.
- Helpers' limbs ease in and out. Measured: 119 snaps in 3.7 seconds before, 0 after.
- test/flash.js fails if a shader doesn't build, and films the cart (cart0 to cart2).

## 0.0.80.1

- PR 17 joined. Turf the Planet plays as before.

## 0.0.80

- The camera sees a wall coming and moves gently (wall0 in js/walk.js). It used to jump up to 13 ft in one frame at slanted walls and corners.
- Wall detail within about 20 ft of the camera fades while you move (phRush in js/photo.js and js/look.js).
- New test: test/glide.js, 80 walks beside walls. Old camera: 21 frames over the limit. New: none.
- flash.js wall0:walk went from 0.25 to 0.31 down to 0.20 (limit 0.3), three runs.

## 0.0.79

- Joined 44449ca: leveled lots, fields and building pads (js/tiles.js), flat ponds and reflecting water, store lettering (js/names.js), bark and roots.

## 0.0.78

- Denver's hills are asked for before anything else, and the first picture and flights there wait for them (up to 8 or 9 seconds).
- Heights that come late never lift a town while you stand in it. They switch on at the next trip or from high up.
- New test: test/rise.js.

## 0.0.77

- Rounded cars with windows and wheels (js/cars.js).
- Fremont Street casinos (js/fremont.js) and movie theater fronts.
- Big unlabeled buildings are no longer drawn as warehouses.

## 0.0.76.1

- PR 16 joined. Turf the Planet plays as before.

## 0.0.76

- 6990e00 joined: the thing you pull changes at Bigger stack 2, 4 and 6 and shows how much sod it holds. Only the picture changes, no numbers (test/tow.js).

## 0.0.75

- PR 15: grass laid out of sight grows as an uneven rounded patch (test/shape.js). A lawn of 873,552 squares from 0.0.74 kept every one, with the same number laid afterward.

## 0.0.74

- Esc pauses every game: nothing moves behind it. Volume, look speed, music, sound and daylight are there (test/pause.js).
- 8c0c996 joined: popcorn rebalanced, and a fault fixed that hid kernels, seeds and mice in the small games since 29 December.
- Popcorn, "100% on first click almost every time": chains now cool down as they spread, kernels lie equally far apart in every pan so they never shrink to dots, and each pan opens a few more levels of the chain upgrades. In made-up play the first tap clears about a quarter in every pan, and picking a spot finishes in about 30 minutes against 50 for tapping anywhere. Old levels and coins stay. New upgrade: Hotter oil.
- The older games drew no kernels, seeds or mice since the grass ring came in on 29 December: js/ring.js had a function named put inside a block, which replaces the shared one. test/popcorn.js checks that sprites are drawn.

## 0.0.73

- Marty asked what the white lines were. They mark finished streets, and were drawn corner to corner. They now follow the street's shape, kept in the save as s.sp. Older finished streets look theirs up when seen from above.

## 0.0.72

- A dark main menu with a picture for each big game, reached from Main menu at the top right in either game. Both saves stay the same after switching back and forth (test/menu.js).
- The update bar on the menu no longer pulses.

## 0.0.71

- PR 14: the camera is held 1.7 ft clear of walls. At midday one frame could change the whole picture by 74 of 255, now under 9.
- Each piece of ground that loads late fades in over three seconds. test/flash.js films both games and runs on every release.

## 0.0.70

- f4e3d09 joined: buildings the map has no label for are told apart better, real roofs on houses with wings, Union Station, Civic Center Station, the Stanley Hotel.
- Open roofs follow one rule, the one from 0.0.69: you can walk and lay grass under them. 2.4 million squares laid under and around them on 0.0.69 were all still there.

## 0.0.69.1

- PR 13 joined. Las Vegas at night in Turf the Planet is the same picture as 0.0.69, pixel for pixel. Signs hold steady from frame to frame in both games.

## 0.0.69

- cfa39bd joined: 86 famous parks by name (js/parks.js). Their latitude and longitude are keys in saves, so entries never move.
- 5003c6e joined: skate parks, rinks, open roofs, sheds, signs, no green tint on far fields. Its test is now called roofs, because both threads had named theirs parks.
- Marty: "the big circle shrinks and I don't know why". Big pieces are counted above the sod, and a message says when they run out.
- Marty couldn't work out how to get the roller. It now shows from the first helper on, with what it needs.
- A fourth version number, like 0.0.69.1, counts as newer. It is for updates of the other game alone.

## 0.0.68

- PR 12 joined: buying Crew equipment while crews pick their next block, calling the crew over before a new hire has moved, and See what they laid. New test: test/call.js.
- Bridges in the ready-made Denver were measured before the hills had loaded, so posts, lamps, trim and weeds stood too high or too low. They are measured again once the hills are in, and the hills load first.
- Parked cars are walked around by the same rule as cars on the highway. Grass still goes under them. Fences, walls and hedges stay passable, so no yard is cut off.

## 0.0.67

- A single error used to stop the next frame from being asked for, so any game froze for good and left no trace. Now the next frame is asked for first, the last five errors are kept in this browser and in Copy report, and one message says what it was. Also for a graphics card that drops out.
- Found while looking for a crash Marty reported on a click. That crash was not reproduced in about 3,900 clicks, so this may or may not be its cause.
- New test: test/faults.js.

## 0.0.66

- PR 11 joined. Turf the Planet's own code is unchanged. Its save is only read, checked with 10 rounds of made-up play in up to six towns: no square lost on either side, also with browser storage almost full.

## 0.0.65

- Nobody Home has what Turf the Planet gained from 0.0.55 to 0.0.64: photographed walls and roofs, shop glass, plank fences, tree shade, the ride-on roller, finished streets, who laid what, and big pieces by hand (PR 10). Bringing a lawn over brings its finished streets. Turf the Planet is meant to be unchanged. test/still.js extras.

## 0.0.64

- Shadows of buildings land slowly. With a low sun, a block that had just loaded put its shade on the walls near it in one frame (a step of 0.12 to 0.20 of full brightness since at least 0.0.57). The shade picture now keeps the old and the new and moves between them over a couple of seconds. test/rouse.js always checks deep night and just before sunrise; before, it used whatever time it was.

## 0.0.63

- Stone garden fountains stood all over the Bellagio's lake: the map lists every water jet there as a fountain. A fountain out in a lake or pond no longer gets a stone basin (Trevi, Bethesda and Trafalgar Square keep theirs). About 15% fewer triangles on that shore. test/maps.js shows.

## 0.0.62

- "hyper realism": walls and roofs are photographs of real brick, siding, stucco, concrete, shingle and clay tile, with their bumps (js/photo.js, js/photos.js). Homes have corner boards, gutters, vents and air conditioners, garages have doors, fences have planks, shops have glass you can see into. Las Vegas tubes glow only after dark.
- The child helper looked "a little creepy": everyone in the daylight game has a new body, hands and a friendly face. Nobody Home keeps the old ones.
- Loading a town no longer waits on the graphics card, and cuts each tile with less work.
- Apartments looked bad: flat boxes, some drawn as shops or offices, carports as little houses. Whole complexes are now recognized in every town and drawn as 2 to 5 floors with open stairs, stacked balconies, real railings, pitched roofs where they belong, covered parking, trees and walks. js/flats.js, test/maps.js flats.
- Buildings go up a little at a time as you walk, so big blocks don't make a hitch. Windows on slanted walls no longer speckle.
- The Bellagio with its lake village, the Eiffel Tower in Paris and Las Vegas, Fremont Street's canopy, the Sphere and the High Roller wheel (js/grand.js). Nothing on them moves or flashes. test/maps.js grand.

## 0.0.61

- "tearing like waves" on hills: the ground is pinned to the world now, so it no longer slides under you as you walk. test/maps.js standing.
- Nothing hangs off bridges, no doubled or knee-high buildings, English beside local names, Greek and Cyrillic spelled out where the map has no English.
- Ball fields, playgrounds, dog parks, benches, stairs and graves (js/fields.js), only where the map has them. Gravestones can't be turfed. test/maps.js fields.

## 0.0.60

- "me and my little trolly just feel so small to this brigade behind me": a ride-on roller of your own (js/ride.js). It shows up in the list after your first finished street, for 1.5 million coins. R climbs on and off, WASD drives, F keeps it rolling with no key held. 10 to 20 ft wide with Wider roll, quicker with Better boots, Tagalongs run along both sides. It comes along to every town. test/ride.js.
- A crew on its way to a far block walked as one person; now everyone has their own pace. Road rollers left single bare squares on sharp turns and slow frames; the stripe is now filled from where they were to where they are. test/spread.js, which also takes an older copy to compare.
- M rises to a map of your green and M again goes back down to where you stood. Go somewhere is J. The Tab key and hints no longer sit under other text. test/ring.js keys.

## 0.0.59

- Finishing a street is a real ending: one named street from one corner to the next, all green. Its signs turn cream with green letters, a pale line marks it from above, and the line by the compass says how green the street you are on is. The last few stray squares fill themselves in. Streets that were already green count too. test/streets.js.
- "everything was lagging out" in Las Vegas: not reproduced here. Three things that fit it are fixed. Each new square near you sent the whole 4 MB grass picture to the graphics card, now only the 64-foot pieces that changed. Map pieces arriving for far-off helpers kept the sharpness control from ever stepping in. Its lowest step rebuilt 37 drawing programs in one frame, now none. test/patch.js and test/sharp.js.

## 0.0.58

- A quiet line shows how far off the Tagalongs are, and they keep chasing across several towns. People shows what everyone has laid, and can color the ground by worker. test/ledger.js.
- "although I love the new menu that shows the percentages, we gotta move it somewhere": two lines on screen, the rest in a Progress list that opens place by place.

## 0.0.57

- Helpers look for their next job a little at a time, so no frame waits for it. With 48 helpers on a big lawn a step went from about 4 ms to 0.3. test/quick.js checks this at each release, run alone.
- The pit on I-25: one height tile loading could wipe heights another was using. Fixed for every town. test/maps.js pit.
- Dry ground by the sea is no longer drawn blue.
- Laying by hand: each big piece unrolls a round patch, up to 16 ft wide, with a hoop to show the size and a count of what it brought in. One sound instead of sixteen.
- Tab opens Upgrades, Q and E only turn, Shift runs, C or Controls lists every key.
- Your towns rank by percent done.

## 0.0.56

- What's new lists recent versions in plain words (notes.json, add an entry at each release).
- Space: a tap hops, a hold lays sod as before. test/hop.js.
- People no longer stretch on hills and bridges, and helpers can work under a bridge.
- "a conglomerated mess once you get really far out": green marks melt into one shape, and town dots that would overlap wait until you zoom in.
- Playtest reports stay in the game and carry the date and time.
- A playtest report showed 1,790 MB of memory after a few towns. Every town visited kept its whole map open. Now only the town you're in and the one you just left stay open. Going back loads the map again, with every square as it was.
- "I might as well be running": laying by hand paid in coins, but the ground barely showed it and nothing said so. Each big piece now unrolls a round patch as wide as your equipment and rolls allow, up to 16 feet, under a hoop that shows its size first. A count of square feet and coins runs while you lay, and one short note explains it. A piece that half fits uses up half. Still 40 at most, one back every 8 seconds, nothing extra for speed. A big piece makes one sound, not one per square.


## 0.0.55

- "if you don't get me off of this fucking Roblox shit": film-like color, soft shade where things meet, real wall and window detail, shadows on walls, more windows lit at night, fresher green. Marty saw the pictures and said to put it in. Nothing about the save changed.

## 0.0.54

- Bridge ends meet the ground, no posts poke up through the deck, and nobody sinks into the road.
- Neighborhoods in any town can be found by name under Go somewhere. New Orleans begins across from Jackson Square, and there are 34 more famous spots. Towns already visited keep their start. test/maps.js quarter.

## 0.0.53

- Zooming out climbs at a steady, slower pace, about 9 seconds from the street to space, and stops soon after the wheel does. Coming home is as quick as before. test/ring.js climb.
- Bellagio fountains rise and fall slowly and stand still for anyone who asked for less motion. The Luxor has its beam at night.
- Real shapes for the Strat, the Welcome sign, the Lincoln Memorial (you can climb the stairs) and the Washington Monument. test/maps.js shows.

## 0.0.52

- The right side of the upgrades window shows only what you reach for while playing. The rest is behind Options, and the update button still shows by itself.
- Your towns run from most grass to least, with percent done beside each name.

## 0.0.51

- "no reason for me to place at all anymore might as well just run", "still better to walk tehn lay", "if i do choose to click the payou is general substantial": running stays enough, but laying by hand now pays off big when you choose to. Up to 40 pieces are ready, each bringing in what everyone who works for you makes in four seconds and covering a patch that grows with Crew equipment. They come back by themselves, one every eight seconds, so nothing rewards fast clicking or long holding. Quicker hands shows how many are ready.
- "just seesm really sterong now as well": Tagalongs run with you exactly as before, but each rolls a strip about half as wide. When you stop, they leave the ground right around you to you. No prices changed. They also keep up now however good your boots are.
- F, or "Keep going by itself" in the list, keeps you walking toward the mouse and laying without holding anything.

## 0.0.50

- Moving progress between games checks first that both can still save, and says so if they can't. Turf the Planet looks and plays the same.

## 0.0.49

- Tagalongs run between towns in a straight line at 25 miles an hour, from wherever they are, and leave real grass along the way. They never teleport.
- Buildings that wake up where you can see them do it slowly, with light climbing the walls once. The rest are counted.

## 0.0.48

- Las Vegas dropped Marty far from the Strip. New towns now start beside a famous sight when it is far from the middle, small gold dots around the compass lead to famous sights, each town gives one free ride to a named place, and the places list puts famous sights first. Towns already started stay exactly where they were. test/maps.js famous.
- The county, state and country have their own percent, between the town and the planet. A small button folds them. test/reach.js.

## 0.0.47

- Long games could have filled the browser's storage. Every town is now saved the short way, which makes a long game's save 4 to 6 times smaller. It happens when the game opens, and each town is compared square by square before the old form is let go.
- If the game can't save, a notice stays up until it can, with a button to keep a copy in a file. If a very old copy of the page ever writes over a newer save, the newer one comes back.

## 0.0.46

- A very big lawn can never fill up the browser's storage without a way out. When a save doesn't fit, the copies set aside at updates make room, those copies are only kept while there is plenty of room, and updating or leaving the game stops if the game could not be saved first. test/room.js.
- Tagalongs remember the town they were hired in.

## 0.0.45

- "dude my guys follow me between towns", "no", "i dont like tha tloses the realizem": Tagalongs stay in the town they are in, like everyone else, and run to you when you come back. Old saves don't say where each one was hired, so the ones that already traveled stay where they are now.
- Marty's stats report showed the game drawing at about two thirds of its size. A slow load was taken for a slow computer, for good. Now loading doesn't count, and the picture goes back to full size once frames are steady. test/sharp.js.

## 0.0.44

- One "Go somewhere" window, top right or M, holds everything to do with getting around: home spots, back where you were, your people, places nearby, your towns and space, with one search box for all of it. The travel buttons are gone from the upgrade list.
- The "ready" notices at the bottom left shrink to small lines a few seconds after they appear.

## 0.0.43

- Start playtest, Add a note (N) and End session, bottom right. Ending saves one report file to Downloads. Nothing is sent anywhere, and saves are not touched. test/playtest.js.

## 0.0.42

- "i wish the green was easier to see when zoomed out": far off, grass gets brighter, and from high up every bit of lawn has a small green mark exactly where it is. The marks fade as you come down, and as a town fills in and shows by itself. test/far.js.

## 0.0.41

- "ive noticed npsc stopping, bad spread just strange things": watched every kind of helper for minutes at a time. Neighbors and yard pros froze for good once the lawn around them was finished, and stood still about 80% of the time even when it wasn't. Now they keep moving and walk to fresh ground. Yard pros take separate stretches of wall, road rollers find a street from much farther off, and nobody gets boxed in behind a building.
- Tagalongs only followed in a line and stayed behind in the old town: they now walk side by side and roll out one wide stripe, spread out around you when you stop, and come along to the next town. The ones left in other towns catch up with you by themselves.

## 0.0.40

- Some of the music was sour: four of the seven pieces had minor chords or clashing notes, and now they don't. Sound also fades out properly when you leave a game. test/music.js.
- The whole planet's percent is back on the main screen, under the town's.

## 0.0.39

- Work behind the scenes. Turf the Planet plays the same, and its own save and crews are only ever read by the new code.

## 0.0.38

- Found while testing 0.0.37: some laid squares could go missing outside Turf the Planet. They come back by themselves, once. Turf the Planet's own save was never affected.

## 0.0.37

- Work behind the scenes. Turf the Planet plays the same and its save is only ever read by the new code. Spoilers are kept in the code, not here.

## 0.0.36

- Puts back work that 0.0.35 left out by mistake, joined with 0.0.35 so both are in. Turf the Planet itself plays the same. Spoilers are kept in the code, not here.

## 0.0.35

- "Yes, half speed, up to 8 hours": crews keep working while the game is closed or its tab is hidden, at about half speed, for up to eight hours at a time. A note says what they laid and earned when you come back. The same hours never count twice, and people in other towns work too.
- Found while testing: the first time someone opened Nobody Home, it started from a garbled copy of a recent Turf the Planet lawn. It now starts from the real one, or the 1.5 million sq ft nearest the middle if it is bigger. Turf the Planet's own save was never touched, and existing Nobody Home saves are left as they are.
- This version can also read a new, much smaller way of saving very big lawns, and only uses it for lawns far bigger than anyone has yet. An old copy of the page, brought back by the browser, now fetches the newest version instead of opening a newer save.

## 0.0.34

- Found while testing, not reported: a crew sent to ground behind walls could walk back and forth in front of it until the game was reloaded. They now leave what they can't reach, and they no longer cross a nearly finished block for a few squares when there is a fresh one not much farther.

## 0.0.33

- "where are my bridges at?" and "We can't add bridges that aren't there. We got to be accurate": the real ones are in, from the map. Walk over them or under them, and turf both.
- "no fucking lanes or anything for the highway", "rocks in the middle": lane lines, concrete medians, no rocks, and the lumps where a road dips under another are gone. The map doesn't say how many lanes there are, so that is judged from the kind of road and its width.
- Still, empty cars on the highways, alone or in a jam. They are always in the same spots, grass goes under them, and you walk around them.
- Buildings could hang in the air for a while on slower computers as the hills rose. Fixed.

## 0.0.32

From a walk around Denver:

- The Capitol "just doesn't have the stairs or anything": it has its west and north stairs, which can be climbed, plus porches, columns, windows and a proper gold dome.
- The art museum shows its underside, has no "crazy front doors" and is "pretty square still": the floor is closed, the entrance is there, and the walls lean and fold like the real one.
- "Civic Center Park looks boring": flower beds, statues, the stone colonnades and City Hall. Flower beds give way to grass.
- Wizard's Chest should look cooler: it has its castle front.
- Washington Park looked bad: trees, reeds and stones along the lakes, geese and the boathouse. The map has almost no trees there, so their spots are approximate. The goose island takes grass.
- "you can't really tell this is DU", a garage with only its elevator shafts, "no big gold building": parking garages have their decks in every town, and the Ritchie Center has its gold tower.
- Carvana "still looks wrong": it is a glass tower with the cars stacked inside.
- Walls that face away from the sun were lit wrongly on landmarks. Fixed.
- "Everything right here is just a concrete jungle", one blended shape: curbs, sidewalks, garage drives and striped parking lots now stand apart. Sidewalks are filled in where the map has none.
- "you cannot tell that that is a dealership at all": car dealers have a glass showroom and rows of cars, shops have windows and awnings, warehouses have roll-up doors. Shop windows glow softly after dark.
- "these look like industrial offices": apartments have balconies and entries, and yards have trees and some fences. The map lacks most yard trees and fences, so those are filled in.
- Posts, balconies, awnings and fence boards are drawn only near you and fade in as you walk up.

## 0.0.31

"go ahead and playtest a few times yourself as well adn feel out the balance". Replayed fresh starts four ways and a second town after 90 minutes in the first:

- Moving to a second town was a wall: prices counted everyone hired anywhere and yard pros had no room left, so the first new hire took nearly ten minutes and there were two people after half an hour. Every town now has its own room, and people elsewhere raise its prices less than half as much.
- Bigger stack and Good soil ate about a third of the coins and did almost nothing, because sod never runs out on grass. Good soil now also pays 8% more a level for squares you lay yourself. Bigger stack stops at level 6; higher levels already bought stay.
- The sod cutter cost twice as much as a whole crew and did half the work. It starts at 900.
- Road rollers hired in the same spot walked inside each other and did the work of one. They now split up, and start at 1,500.
- Wider roll goes up six times a level instead of nine.
- With the biggest machines, crews in a town you had left worked faster than crews you were watching. They no longer do.

## 0.0.30

- Street signs stand at main corners, key places carry their real names, and one small line by the compass says which street and neighborhood you are in.
- "I want more people to hire": the Road roller rolls a stripe down the street, takes the turns and keeps going. The Tagalong follows you and lays grass where you wander. Crews now go past twelve, yard pros and sod cutters to ten.
- Getting dropped off inside a town is something you earn: "Rides around town", 10,000 coins, once. Walking, picking a town and home spots work as before.

## 0.0.29

- "might as well doo active liught and active weather and stars per area": every town now has its own real sun, moon, planets, stars and weather, right now. Building shadows move with the sun, lamps and some windows come on after dark, and from space you see day, night and city lights.
- Storms never flash. All changes fade, and nights stay bright enough to lay sod. "Real sky" in the menu holds it at daytime instead.
- Castle Rock and other towns that could not be looked up: Go to a town now knows 214,000 more, and takes a state, such as "Salida, CO".
- "i can hear all my guys cut i cant see thjem": neighbors and yard pros sounded right beside you from anywhere in town. Now you hear only people within about 60 feet, quieter the farther off they are. On hills, someone in view could also vanish from the picture; fixed.

## 0.0.28

- "buy like home points that you want to go back to", "Not too many, but a couple": Home spots in the Menu. Three at most, for 500, 5,000 and 50,000 coins. Name them, move them, go back from anywhere.
- Coming back to a town now puts you where you last stood there, and B takes you back to where you were before a jump.
- Your people: a list of everyone you hired, and a way to go see them.
- "I do kind of miss the daunting like zero point 0.0000125% done meter": back, under the town name, every zero included.
- "I don't need a suggested buy": gone. "I know how a compass works": the words beside it are gone.
- "monitor stats, monitor FPS": P shows a small stats view, T marks a tear, and there is a report to copy.

## 0.0.27

- "Everything's still just flat, huh?", and mountains that should be walkable: the ground now has its real height, everywhere. You can climb the hills around Glenwood and turf them. Nothing already laid moves.
- "you can't get to the Bellagio": Go to a place in the Menu takes the name of a park, hotel, landmark or street corner the map knows, and sets you down there.
- "So weird to zoom out and only see like the small square sections": the whole town shows when you zoom out.
- The goal for a town no longer counts its lakes and rivers.

## 0.0.26

From a walk down Colfax and Broadway in Denver:

- "there an occasional weird grass tear", "It's when I turn", "screen tearing going on the buildings too": two causes found. Turning beside a building swung the camera through the wall for a moment, so walls and grass were sliced open. The camera now never enters a wall. Also, every few hundred feet the grass picture sat in the wrong place for a fraction of a second. Both have a test now (`test/steady.js`).
- "You got trees in the road": real trees and lamps that land on a street are moved to the curb, or left out if there is no curb near. The streets are drawn a little wider than some really are.
- "I can't look up": right-drag now goes all the way up, for towers and the sky.
- "which way is souuth lol": a small compass, top left.

## 0.0.25

From an hour of play in Bloomfield, Glenwood, Basalt, Las Vegas, Cancun, Tulum, New York and Paris:

- "it always gets stalled by the rate that I stand on the grass": sod never runs out while you stand on grass. Out on bare ground a new piece still takes a moment.
- "you can't expand unless you're connecting it to something that you already have": grass can start anywhere. From high up, a click on the ground sets you down there. Long walks turn into a jog.
- "Oh man, they're so slow": crews and sod cutters now walk along unrolling strips, block by block outward from where they were hired. A new upgrade, Crew equipment, goes from rolls by hand to wide tractors. A small town used to need about 46 days with everything bought; by estimate it is now about 20 hours of play. Squares from crews pay less than yours, and later crews cost more, so coins don't run away.
- "a desert wasteland", "brown, brown, brown": trees leaf out, shrubs, flowers and young trees come up in new grass, dry brush covers bare ground, and the sky clears as the land around you turns green. Big smoggy cities start hazy.
- "the grass drops orthogonally": the edge of the grass wanders, and mower stripes follow the town's own streets. Streets under grass show as a paler, shorter strip.
- "every house looks the exact same": gables, dormers, flat parapets, porches and stone bases, with walls and roofs painted for the part of the world. Las Vegas and a few other cities have lights that glow and never blink.
- "we're grassing the rivers": water stays water. You can wade across. Grass already on it stays.
- "lots of mailboxes in the street", "the creepy gate doesn't do anything": nothing stands in a street now, and the gate has something to say.
- "we might need more than one song": seven pieces, a new one every few minutes, with a quiet spell in between.
- "I don't know which upgrades are ready", "the menu still needs some love": the wheel is a plain list now, with one suggestion on top and a note above the ring when something is ready. The town list shows the last five.
- Big lawns save in much less room.

## 0.0.24

- "Man, those are some sharp mountains" (Bloomfield, New Mexico): some browsers slightly change the pixels a page reads back from a picture, and the mountain heights were read from a picture, so small changes became spikes hundreds of feet tall. They are read directly from the file now.

## 0.0.23

"you should spend some time reviewing the game yourself and upodate as needed". Played new and long saves in several towns, and fixed:

- Backing up to a building put the camera inside the bricks. Now it climbs and looks down over your head, and roofs right above you open up.
- Two crews hired in one spot stood on top of each other. Now each takes the next plot over, and everyone still comes when called.
- New hires start beside you and walk to their ground. Nobody can start inside a wall, squeeze between two touching buildings, or come back from a reload somewhere they weren't.
- Finds and lights paid 1.5 times more for every finished town, which ran away to absurd numbers without a map connection. They now grow by a steady amount.
- The first whole crew costs 800, a yard pro 500 and a sod cutter 1,600.
- A new town waits for its real map before you land, up to nine seconds, instead of swapping out made-up houses around you.
- People are drawn as a few pieces instead of forty, so a big crew costs about a quarter as much to draw.
- Lost things on the ground are solid objects with shadows. The ring says how far along you are: 201 of 320 sq ft, a school bus.

## 0.0.22

- "ui looks like trasdh btw", "i know ive said that", "but its terrible": a whole new screen for Turf the Planet, in the look Marty picked. A small ring of grass holds the coins. Click it, or press E, and it opens into a wheel for hiring and upgrades. The other games keep the old screen.

## 0.0.21

- "in denver do the building still light if i circle them ingrass?", "i think some sort of pgress with the buildsing is fun": every real building wakes up now, not just eight. Turf 15% of the two-foot strip around one and the porch light comes on, half and the windows follow, 90% and flowers come up out front. Lights fade up over a few seconds.
- Coins go by the size of the building, with a little extra at 5, 10, 25, 50, 100 lit and so on. Landmarks count too, from the grass around their bare ground.
- Lights already on stay on. New test/wake.js.

## 0.0.20

- "i really need you to dive into data and figure out how to parse it or pull as needed": any town now loads its real streets, buildings, water, trees, town line and hills a few seconds after you arrive, straight from Overture Maps. Denver carries on past its old edge.
- Every square, helper and coin moves onto the real map. Grass that would end up under a real building moves to open ground close by. With no connection, a town stays as it was.
- "i mean maybe start denver", "you doont turf the monuments": real landmarks stand where they stand, from the same data. Buildings mapped in 3D are drawn from their real parts, and the ground around statues, fountains and towers stays bare.

## 0.0.19

- "yard pros are hard borken": they only knew about a handful of buildings, and froze when a real wall stood between them and one far away. Now they take the nearest building wherever they are hired, go all the way around it, then on to the next. Yard pros already hired start working on their own.
- Nobody gets stuck behind a building any more. New test/crew.js hires every kind of helper in two towns, near and far, and fails if anyone stands around.

## 0.0.18

- "i need a fucking crew though omg", "are neighbor kids my only thing": one hire now brings four people who lay a strip eight feet wide, side by side. Another crew for every 10,000 sq ft of grass, up to 12. A yard pro and a sod cutter can be hired too.
- "neighbor kid was funny": the matching safety vests are gone. The crew is the neighborhood, and looks are rolled separately from the part each person plays.
- "dont like the real ground?" "yeah": grass is what everyone lays again, on the real map. Real squares already laid stay. G still swaps to real ground. The finds turn up under grass too.
- "sorting system and ranking so i can see like most complete areas": the town list sorts by most done, recent, crew or name, grouped by state and country.

## 0.0.17

- **"the child labor is starting to look a little wieird"**, **"it does have a racial undertone now i can see"** Both fair. The helpers are now a present-day landscaping crew of grown-ups: company shirts, vests, caps, beanies, all kinds of people, and you are one of them, with a cart. Everyone already hired carries over.
- **"building the wolrd sf by sd"**, **"turf the world is also kinda an idea"** In Denver, press G to switch between laying grass and laying what is really there: street, sidewalk, parking lot, lawn, flower bed. Both count. Grass already laid stays grass.
- **"where thigns are still hidden in the terrains"** Real ground gives things up. No more said here.
- **"i little too spooky on the musi"** Birds, a breeze and a few plucked notes instead.
- Grass far from the middle of town now draws properly.

## 0.0.16

- **"oof that character model is harsh"** A small storybook gardener instead: big straw hat, coat, scarf and boots. The kids match, smaller.
- **"lol whats with the chair" ... "not on this one"** No more chairs here. Nobody Home keeps its own.

## 0.0.15

- **"honestly i think real mpas and real zones are crticial"** Denver is real now: about 4,000 feet around Colfax and Pearl, with its streets, paths, 1,348 buildings, street trees and lamps, the Capitol, the Cathedral and the Molly Brown House, downtown and the mountains to the west. The city line shows from high up.
- **"i dont think a town is finished by buildings it by landmass on a map"** Denver counts real land: 4,312,629,512 sq ft.
- **"that roblox feel scuks lol"** Real dirt, asphalt, brick and roof textures, a low sun with long shadows, and people with human proportions, in every town.
- Grass laid in the placeholder Denver keeps its exact spot. Squares that would be under a building are laid again nearby, so the count never drops.
- **"this is a lot, as well as the bar is a lot"** Coins and the town's progress stay on screen. Everything else is behind Menu.
- **"i wanted this more as a whimshical historically accruate geohrapgical exploration"** The scares are switched off here. Nobody Home keeps them.

## 0.0.14

- **"its basically a seizure issue"** Right. The fast flicker is gone from every game, including Nobody Home (the one change made there). Light only fades, over seconds, at most once in 25 minutes of play, and not at all when the computer asks for less motion.

## 0.0.13

- **"oh just have them learn to ffree roam the earth to the best of their abilities"** A helper with no dirt left in reach walks over the edge of the grass and keeps going, on foot, for as long as you play. Those in other towns do the same.

## 0.0.12

- **"in every zone there is a door ... damn dude i wanyt more"** The doors care about grass now. No more said here.

## 0.0.11

- **"it lost all my stuff first off"** Versions before 0.0.8 threw a town's grass away when you left. The Glenwood squares held in the Nobody Home copy are put back, and lost towns are filled back to at least the number of squares the total says were laid there. Every game's save is now copied aside before a new version touches it (`slop.<game>.before`).
- **"i dont think a town is finished by buildings it by landmass on a map"** Grass around the houses now only means every light is on. Finishing a town by its real land area comes with the real map data.
- Arriving in a town no longer puts a roof between the camera and you.

## 0.0.10

- **"im not clicking my next town btw its just kinda happening"** The last press you made while laying sod was still remembered when the view reached space, and counted as clicking a town. Zooming in could also land you somewhere new. Now only a click made in space picks a town, it asks first, and scrolling in always brings you home.
- **"i wouldve picked my home to start"** and **"i dont even know how to go back"** "Go to a town" finds any town by name and lists the ones you have been to. You can leave any time, and unfinished towns wait.
- **"I think the grass could look better too, since it's like a main concept of the game"** New blades that bend, catch light on both sides and move in the wind, with lighter and darker patches and a few daisies.
- **"Everything's gray, brown" / "turn off the dots"** Different dirt in deserts, tropics, steppe and tundra, and a button that hides the dots. Pulling back to space no longer unwinds old turns.
- **"I'm still gaining coins off of my other guys, right?"** Yes, and a line now says how many are working and where.
- **"H to call the helper over should be a whistle"** It is. The cursor also shows the wider roll.

## 0.0.9

- **"you gootta make that update button more obvious"** A banner across the top of the page, over every game: which version is ready, what changed, and one big button (or U). Open tabs check every minute.
- **"oh no, my kids came with me to the new town"** Helpers that 0.0.7 dragged along go back to the town before, and none are lost.

## 0.0.8

- **"he doesnt teleport with me between towns they stey and work outword from their spoots"** Helpers belong to the town they were hired in. They work outward from their own spot, up to 30 feet, at a walking pace, and keep going while you are in another town. H calls the ones in this town over, on foot.
- **"the new town is he same town but eslewhere"** Each town now has its own layout, colors, house shapes and one tall thing, picked from its place on the map. Towns you leave are kept, so you can go back.

## 0.0.7

- **"i thiunk maybe actually go back to third for now"** In first person the mouse can't reach the upgrades. Third person is the default again, V still peeks through your eyes.
- **"do i get helpers at some point cause this is insane"** Neighbor kids, from 60 coins. Each works within 14 feet of where you hired them and walks everywhere. H calls them over.

## 0.0.6

- **"the liminal terror of this i love, i kinda wish we could keep this"** 0.0.5 is frozen as its own game, "Nobody Home", starting from a copy of the walking save. `js/empty.js` should not change.
- **"wheres my reset with new version but save progress button?"** Every game has "Update, keep progress". It lights up on its own when a newer version is out. The wipe is now called "Start over" and sits apart from it.
- **"needs to be probably first person"** A trial: you see through the walker's eyes, click to look, hold to lay sod at the dot. Scroll out for your body and then space. V or "Switch view" brings the old camera back.
- **"i actually could dig thise"** The slow pace and one-square-foot pieces stay.
- **Glenwood Springs: "no mountains and a giant chair is interesting though"** Real terrain is next, starting there. The chair stays.

## 0.0.5

- **"cant zoom in"** Scrolling was ignored in space until a town was picked. Now it goes from space to the ground and back.
- **"did i get to choose my starting point where in the world am i?"** A prompt says to pick a town, the town under the cursor shows its name, and a label on the ground always shows town, region and country.

## 0.0.4

**"the growth on this is far to much ... we gotta be like a single person walking around"** Turf the Planet starts over as one person laying sod by hand, one square foot at a time, on a full-size Earth. The chain version moved to "Older sketches" as Seed the Planet.

- **"goals ... for finishing towns, cities, regions"** First step: real towns from GeoNames. Grass around a house lights it up, and lighting every house finishes the town. Finished towns glow from space. Regions come later.
- **"the space vibes are nice"** You pick your town from space, and can zoom all the way back out.
- **Seed the Planet (0.0.3): Fine, too fast, more things to find.** 3% in 5.3 minutes, then 7.8% at 7.5. One walker lays about 200 square feet in 4 minutes. Small odd things now turn up all over.
- **"i dont think the kids should be able to move that far"** The kids jumped to each new flag and seeded a big patch at every stop. In a 2 minute test they made about 20% of the growth; seeds made the rest. Now they stay in the yard where they were hired, walk, and lay one patch at a time.

Next asks: better graphics, shaders and ground textures, real monuments you can cover and explore, and real weather.

## 0.0.3

- **"the water and lakes and river are so damn wrong"** They were made up. Lakes and rivers now come from Natural Earth, and a test checks real places (Great Lakes, Nile, Amazon, Danube). The ice line is closer to real too.
- **"get a button for resetting"** Every game has a reset with a confirm. It wipes that game only.
- **"the camera needs easier movement like right click"** Right-drag, WASD or arrows, and scroll zooms to the cursor.
- **Old lawn: "big circle no moving map, cants see any of the npcs"** The menu now leads with the planet, and the old lawn sits under "Older sketches". On the planet, two kids start with you, carry sod and leave a strip behind them. The soil changes color by region.

## 0.0.2

**"the music is making me want to die"** Music is off unless you turn it on, with its own button. The planet gets slow ambient sound instead of a tune.

**Popcorn (poc-4): Tickled. "grows way out of control", things get small, buttons get buried, "100% on first click almost every time".** The pan now sits below the top bar, unpopped kernels draw on top, and bought-out upgrades fold away. Tuning so the early game's choices last is next.

Every game shows its version number.

One main game now: **Turf the Planet**, a 3D Earth covered in grass. Pop Goes Everything stays as its own game.

- **Lawn: "dont like that its a circle and its just clicking", wants to pull it and see the kids.** Seeds spread along the ground they land on. Rivers carry grass, sand soaks it up, puffballs throw it over the horizon. Kids carry sod to your flag.
- **Popcorn: liked for the mild strategy.** A dashed ring shows roughly how far a seed reaches, and seeds are limited, so the spot matters.
- **Cheese journal: "weird".** No written story here. Things hide in the ground, the sky and the sound.
- The flat lawn sketch also got pulling, visible kids and things to grow over.
- Pacing: the bot finishes the planet in about 19 to 20 minutes.

## poc-4

**Pop Goes Everything: Tickled. "Best concept so far."** Also reported: no music in any game, and the Send button is broken.

- Music was running but far too quiet. It is several times louder now, with notes small speakers can play.
- The public web page has nowhere to store notes, so its button now copies the note.
- Two more pans (Volcano, The Moon), four special kernels, 14 hidden prizes, and unpopped kernels that talk. Their lines tell a story.
- A pan needs three good batches before the next one. The bot now takes about 8 minutes, up from about 5.

**Lawn, the Whole Planet: Tickled. Too slow, would play for hours.** Wants to pull the lawn in a direction and see the kids working. Next up.

## poc-3

**One Million Crumbs: Tickled. Too fast, more things to find.** Marty liked how 10 Million Pixels hides things and slowly tells you more, and asked whether the blue did anything (it was only currency).

- Eating blue now gives that mouse a few seconds of extra speed and bigger bites.
- Buried: ten story notes from Captain Pip, six more objects and five sealed camps of lost mice. Nothing buried shows until a mouse uncovers it. A journal keeps what was found.
- The golden crumb ending changes if every note was found.
- Pacing: the bot now takes about 19 to 32 minutes to find the golden crumb, up from about 8.

**Good Boy Digs a Hole: Fine.** Too close to the game it copies. Parked, no changes.

## poc-2

Added a play log and direct links (`#cheese`, `#dog`, `#popcorn`, `#lawn`), so a sitting can be reviewed afterwards. No game changes.

## poc-1

First build. No feedback yet. Bot finish times, buying the cheapest upgrade every 3 seconds:

| Game | Bot finishes in |
| --- | --- |
| One Million Crumbs | about 8 minutes, never whistling |
| Good Boy Digs a Hole | about 9 minutes |
| Pop Goes Everything | about 5 minutes |
| Lawn, the Whole Planet | about 39 minutes |
