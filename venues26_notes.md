# The Window Seat • interior sets

The six sets are built from the same code in the game and the export tool. Each one has its own walls, practical lights, moving fittings and a city view. The walking area uses a common plan so the player can locate the two witnesses, workbenches and night desk in a new neighborhood.

| Site | GLB | Blender frame | Details | Moving parts |
| --- | --- | --- | --- | --- |
| Pier Six Tailors | 00.glb | 1 | Water-stained coat hems, thread spools, repair benches | Ceiling fan |
| Carillon Fare Office | 01.glb | 49 | Brass arches, ticket machines and an elevated clock | Three clock hands |
| Glasshouse Clinic | 02.glb | 97 | Ward beds, oxygen lines, lit baths and handrails | Two ventilators |
| Rooftop Kitchen | 03.glb | 145 | Serving counter, pans, stoves, night service lamps | Two extractors |
| Juniper Apartment | 04.glb | 193 | Brass helmet, air cylinders, wall stove and ferry print | Ceiling fan |
| Meridian Cinema | 05.glb | 241 | Stepped seats, lit aisle, projection booth and harbor reel | Two spools |

Open **Stops_V26.blend** in Blender 4.3.2. Play the timeline at 24 fps for six two-second camera moves. The camera cuts follow the order in the table. Each set is parented to one empty. Moving that empty repositions the collection around its local origin. Geometry is batched by finish. In Edit Mode, hover over a piece and press L to select linked vertices.

The study contains 140 meshes, 250,902 triangles, 70 packed images, 48 lights and 11 animated pivots. The GLBs have five point lights per location. Blender adds three area lights per set. The game adds the actors, tabletop instruments, evidence, clue-dependent illumination and transparent effects. The exterior views use previously generated stills from the game. Only one room is needed at a time.

## Rebuild

Run in the source folder after installing the project dependencies and unpacking the game assets. Python Playwright and Chromium are needed for the first two commands. Set CHROME_BIN if the executable is outside /tmp/chromium. The scripts use a Linux filesystem with /tmp.

~~~sh
WV26=768 NV26=2 python3 venues26_export.py
python3 venues26_sheet.py
python3 venues26_sheet.py --detail --output /tmp/Stops_V26_detail.jpg
blender -b -t 2 --factory-startup --python-exit-code 1 -P venues26_blend.py -- --out /tmp/Stops_V26.blend
blender -b /tmp/Stops_V26.blend -t 2 --python-exit-code 1 -P venues26_blend.py -- --check --frame 49 --width 768 --samples 7 --render /tmp/Stops_V26_Proof.jpg
~~~

The exporter writes to /tmp/venues26 by default. NV26 selects how many review images to render per room. SV26=05 limits the export to Pier Six and Meridian. Set GLB=0 and NV26=0 for a quick construction test.

## Integration

Call venue26(i), await ready and add root to the scene. Coordinates are in metres with Y up. The entrance is on the positive Z wall. The nominal walking area covers X ±2.65 and Z ±5.30. Two plinth tops are centered at X ±1.60, Y .884, Z 1.04. The night desk is centered at X 0 and Z −4.97, with a working height of .90 m. The geometry check samples mesh vertices between .027 and 2.10 m above the floor and excludes those three furniture footprints. Actor clearance and navigation belong to the host controller.

Call step(t, active, resolved) every frame. The first argument is time in seconds, active is true when both clues are ready and resolved is −1 before the decision, then 0 or 1. The desk indicators, reflected light and cinema response follow those states. Call dispose() when leaving. The exporter checks finite geometry attributes, successful texture loads, 240 state updates per set, embedded images and every quaternion track. The Blender check verifies the camera cuts, image packing and animated pivots after reopening.
