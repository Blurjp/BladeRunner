# South Port fleet · V24

Open **South_Port_Fleet_V24.blend** in Blender 4.3.2. Select frame 1, 9, 17, 25, 33 or 41 and press F12 for the corresponding service bay. The initial view is a fast textured preview. Cycles renders the painted surfaces, strip lighting and service floor. The six original exterior models have their own top-level collections. Move the named root empty to move an entire vehicle. The last three collections contain the cameras, maintenance bays and area lights.

| Bay | File | Vehicle | Main moving parts | Length × width × height in metres | Triangles |
| --- | --- | --- | --- | --- | --- |
| 01 | 00.glb | Minnow · hydrofoil ferry | Twin waterjets and radar | 12.61 × 4.60 × 5.85 | 12,806 |
| 02 | 01.glb | Claret · monorail tram | Two wheel assemblies | 14.98 × 3.37 × 4.72 | 6,884 |
| 03 | 02.glb | Kite · medical VTOL | Two ducted fans | 9.57 × 9.92 × 3.69 | 19,900 |
| 04 | 03.glb | Ox · freight rover | Six off-road wheels | 9.09 × 4.11 × 3.69 | 16,142 |
| 05 | 04.glb | Lucent · private airship | Four ducted propellers | 20.40 × 8.33 × 7.73 | 32,756 |
| 06 | 05.glb | Daybreak · orbital rescue shuttle | Three landing gear assemblies | 14.77 × 11.94 × 5.95 | 15,564 |

Each GLB embeds its own surface maps, signage and a four-second **In service** clip. The six independent clips contain 20 quaternion animation channels across the fleet. The 24 fps Blender project retains the actions. Scrub the timeline to inspect the motion. A complete loop ends at frame 97, which duplicates the initial rotation. The playback range ends at 96. Clear the camera markers to keep one camera active for the whole loop.

The source batches stationary geometry by finish. Use Edit Mode and select linked geometry over an individual island for local edits. Preserve the vertex colors and UV maps when transferring the materials to another renderer. The exported meshes represent the exteriors and running gear. The game handles the journey, interviews and interactions separately. The plate glass uses baked stylized reflections.

## Runtime API

Call `fleet24(index)` with a zero-based index. Add its `root` to the scene and call `step(elapsedSeconds, normalizedSpeed)` on each rendered frame. The assembly includes lights, animated mechanical parts and dimensions. The bow faces −Z and +Y is up. The origin sits at ground level for five models. The ferry origin sits at water level and the foil blades extend below it. Call `dispose()` to detach and release the model. The governor uses elapsed game seconds and a clamped speed between 0 and 1.

## Rebuild and validate

Run these commands in the repository directory after installing the project dependencies. The desktop tools require Python 3 with Playwright, Chromium, Node and Blender 4.3.2. Set CHROME_BIN to the browser executable if needed. The scripts default to /tmp for local outputs.

```sh
node fleet24_test.mjs
python3 fleet24_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P fleet24_blend.py -- --output /tmp/South_Port_Fleet_V24.blend
blender -b /tmp/South_Port_Fleet_V24.blend -t 2 --python-exit-code 1 -P fleet24_blend.py -- --check --render /tmp/flight-final --width 896 --samples 12
python3 fleet24_sheet.py
```

The Node test covers buffer bounds, physical bounds, 160 updates per vehicle, motion and cleanup. The exporter checks every mesh before and after glTF reimport, verifies animation channels and embedded images, and writes the per-file digest manifest. The Blender check reopens the saved project and confirms all 20 actions move, images are packed, and each of the six camera cuts selects the correct bay. The contact sheet uses the six Cycles renders.
