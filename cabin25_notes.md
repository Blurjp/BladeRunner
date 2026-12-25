# The Ebb Line · Between Stations

## Boarding the fleet

The same six IDs drive the exterior models, interiors and boarding sequence. Each cabin has an 11.16 m deck and 2.65 × 8.50 m of central walking space. The helm faces negative Z. The aft hatch is at positive Z. Coordinates use metres with the floor at Y = 0.

| GLB | First frame | Cabin | Fittings | Runtime triangles | Mesh batches |
| --- | ---: | --- | --- | ---: | ---: |
| 00 | 1 | Minnow | Varnished benches, paired life rings, brass wheel, working wipers | 72,326 | 38 |
| 01 | 49 | Claret | Straps, stop panels, manual doors, signal flags | 46,992 | 33 |
| 02 | 97 | Kite | Wheeled stretchers, infusion equipment, vital signs monitors | 39,838 | 27 |
| 03 | 145 | Ox | Coil reels, restraints, cargo frames, load cells | 51,872 | 30 |
| 04 | 193 | Lucent | Carpeted observation lounge, drinks cabinets, pendant lights | 91,156 | 31 |
| 05 | 241 | Daybreak | Harness seats, escape pods, orbital rendezvous display | 42,622 | 34 |

## Blender study

Open Cabins_V25.blend in Blender 4.3.2 or a compatible version. Scrub the timeline for six two-second moving camera shots. Each cabin has a separate collection with a root empty, five point lights and three soft lights. Hide its Exterior subcollection to remove all four background cards. Imported geometry shares meshes by finish. In Edit Mode, place the pointer over a piece and press L to select linked geometry. Each dial and steering pivot keeps its own animation.

The standalone GLBs use open windows, packed materials, five point lights per set and a four-second mechanical animation named Underway. The game adds translucent glazing, animated light sweeps, warning pulses, live instrument layers, people, mission props and the world outside. The GLBs and Blender study do not include the game's boarding logic or cabin props generated separately at runtime. In particular, the RK-72 receiver sits on the host's plinth.

## Runtime hooks

- cabin25(k) builds a group and returns root, ready, step and dispose. The game supplies Three.js as T and texture resolvers art23 and art24. The ready promise resolves to one Boolean per requested image.
- step(seconds, speed, alarm) accepts speed from 0 to 1. The main CRT updates eight times per second. A slow pulse runs through the overhead and deck lights during an alarm.
- receiver25(r) supplies a second group at (−1.05, 0.884, 1.10). Its step(seconds, [band, tune], locked, hull) takes two integer digits and remaining hull health from 100 to 0. Lock and hull state drive the live scope and status lamps.
- Call dispose on both components when leaving. Neither component owns the scene environment.

## Rebuilding and checking

Run these commands in the game source directory after installing the game's npm dependencies and Python Playwright. Set CHROME_BIN to a Chromium executable. The default executable is /tmp/chromium. Keep the visual asset directories in place during assembly. All Blender textures are packed when saved.

~~~sh
WC25=1056 NC25=5 python cabin25_export.py
python cabin25_sheet.py
python cabin25_sheet.py --detail --output /tmp/Cabins_V25_Instruments.jpg
blender -b -t 2 --factory-startup --python-exit-code 1 -P cabin25_blend.py -- --out /tmp/Cabins_V25.blend
blender -b /tmp/Cabins_V25.blend -t 2 --python-exit-code 1 -P cabin25_blend.py -- --check --frame 1 --width 736 --samples 7 --render /tmp/Cabins_V25_Proof.jpg
~~~

The exporter writes /tmp/cabins25/00.glb through 05.glb. Set GLB=0 to run the WebGL checks and previews only. SC25=15 selects Claret and Daybreak. The five review views are the center aisle, side aisle, side fittings, helm and alarm. The preview images place temporary concept art outside the windows. Those cards are excluded from GLB exports.

The harness checks finite geometry attributes, loaded textures, 240 steps per vehicle, animated track counts, and vertex clearance inside the central aisle between Y = 0.027 m and Y = 2.1 m. This geometric check does not simulate a player collision capsule. The Blender check reopens the saved scene and verifies image packing, camera cuts, collection structure and animated pivots.
