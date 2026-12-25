# The Ebb Line / South Port     13
Open The_Ebb_Line_V13.html in a desktop browser with hardware accelerated WebGL 2. All runtime material resources are embedded. Allow time for initial decoding. To migrate progress use Save on the earlier file and Load save in this version.

## Inspect the fleet
Choose Free drive & flight. Click Inspect, Next detail and Full view. Drag to rotate and scroll for zoom. The two detail cameras per vehicle cover wheels, rear trim, cab, side doors, engine intakes and nozzles. Turn off FX when reflections affect performance.

Kestrel and Vesper support W/S acceleration and braking or reverse, A/D steering, Shift boost and Space handbrake. Solstice and Albatross support W/S pitch, A/D roll, Q/E heading, Shift and Ctrl throttle, Space brake. C changes camera direction, Esc pauses and R repairs. The airborne start faces the runway at Z +172. Flight and driving use a bounded port sandbox. The metro carries passengers only.

Choose Walk cabin to inspect or Pursuit to play inside Undertow, Solstice or Albatross. WASD moves, drag to look, C turns around, Shift sprints, F stuns, Space dodges and E collects a case. Cabin and cockpit controls use separate game modes. Older missions still have scripted sequences. The four storefront types are textures in this driving district. The campaign has separate explorable interiors.

## Assets and limitations
The Blender files contain the geometry created with the project's scripts. The master project uses full resolution embedded material sources, six imported rigs and the three walkable modules north of the fleet. Select the relevant collection in the Outliner and use Frame Selected in Material Preview. The character rigs reuse the original faces, weights and animation clips. A torso-height mask mixes a second weave into the original baked surface. It is approximate near overlapping arms. The standalone character GLBs preserve their original bakes. The browser applies the cloth overlay in its shader.

Higgsfield supplied material color images, window panoramas, storefronts and additional modeling studies. The glass views scroll with the vehicle type. They do not track the actual pilot position. These surfaces use planar UVs, tuned metalness and roughness, and color-derived bump in Blender and Three. Standalone vehicle GLBs contain base color maps and material factors. No calibrated height scans, soft-body simulation or new AI-generated 3D meshes are included. A few seams and repeated facades remain visible. Full-resolution design studies in the art archive are independent proposals, with shape and view differences. Do not assume mechanical dimensions from them.

## Build from Source
With the included GLBs and maps, install locked Node dependencies with npm ci, run python apply13.py then python build.py. Output is D09.html. WebGL uses Three and Rapier. License files are included.

For an optional geometry rebuild run python geometry13.py with NumPy and SciPy, followed by blender -b -t 4 --python-exit-code 1 -P studio13.py from Source. This creates the two self-contained Blender files and eight GLBs. Run the web build after this. For the master, extract the art archive and copy the PNGs from maps into Source/maps, then run blender -b -t 4 --python-exit-code 1 -P master13.py. Tested with Blender 4.3.2.

For validation export CHROME_BIN pointing to Chromium, install Python Playwright and run python review.py and python check_release.py. review.py builds a separate instrumented page and steps simulation state for reproducible captures. Run python stats13.py for per-model image, textured material, triangle and animation counts. No target hardware performance claim.

## Art review
The current shuttle and airliner share a pressure-hull profile. The orange shuttle wings, four nozzles and thermal tiles help at medium range. A more distinct lifting body needs new sections and separate damage volumes before replacing this silhouette. Distant city views are flat panoramas with limited parallax. Storefronts repeat within a block. The next environment pass should vary frontage length and build depth behind shop windows. The vehicle concept sheets include design alternatives and may differ from the playable fleet.
