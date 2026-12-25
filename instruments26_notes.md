# The Window Seat · Service machines

All six mechanisms use the application's existing evidence mesh builder. Each has three selectable drums, backlit strips, a spring flag and a different mechanical response. The illuminated strip turns from amber to teal on registration. The monitor and gauges are fictional props.

| GLB | Venue | Motion | First Blender frame |
| --- | --- | --- | --- |
| 00 | Pier Six | Treadle flywheel, needle and coat cuff | 1 |
| 01 | Carillon | Press lever, gear train, twin stamp dies and fare tickets | 121 |
| 02 | Glasshouse | Record strip and live pulse trace | 241 |
| 03 | Rooftop Kitchen | Service bell, order slips and printed receipt | 361 |
| 04 | Juniper | Two gauge needles and hinged faceplate | 481 |
| 05 | Meridian | Film reels, gate sprockets, lens extension and beam | 601 |

## In the game

Call `instrument26(k)` with the venue index from zero through five. Put the returned root on the tabletop with local +Z facing the viewer. The reported width, depth and height are in metres. Allow a clear path in front of Meridian for the projected light.

Call `step(t, values, locked)` each frame. Use seconds for the time and three integers from zero through three for the selectors. The printed values are one through four. All three wheels turn independently along the shortest path. Allow roughly one second for the registration mechanism to finish. Call `dispose()` when leaving the room.

## Offline QA and interchange

Run from the repository root after installing the game dependencies. The checks need Python Playwright, Chromium and Blender 4.3. Set CHROME_BIN to a Chromium executable if necessary. The example uses the default temporary paths on Linux.

~~~sh
python3 instruments26_export.py
python3 instruments26_sheet.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P instruments26_blend.py --
blender -b /tmp/Machines_V26.blend -t 2 --python-exit-code 1 -P instruments26_blend.py -- --check --proof /tmp/Working_Machines_Proof.jpg
~~~

The standalone WebGL check cycles every machine through all 64 settings, tests physical mesh bounds on the stand, verifies finite vertex data and draws open and registered states. The lamp beam extends into the room and is excluded from the collision envelope. The exported GLBs contain a five-second 24 fps demonstration with all textures embedded. The test checks the resulting animation tracks for movement, finite values and unit quaternions. Demo settings are independent of the story clues.

In Blender, scrub frames 1 through 720 to see the six camera cuts. Each station has its own camera, three studio lights and a separate collection. The mechanisms have independent pivots. Static parts are grouped by material. Use linked selection in Edit Mode to select individual components. The exported animations carry the mechanical movement. The moving pulse trace, interactive wheel choices, changing emitter colors and cinema light beam run in the game.

The preview sheet in /tmp/Machines_V26.jpg shows synthetic review lighting. The actual venue lights, people and surrounding objects come from the game.
