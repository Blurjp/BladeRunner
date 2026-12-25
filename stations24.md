# South Port · Six interiors

Open South_Port_Interiors_V24.blend in Blender 4.3.2. Scrub the timeline in camera view to tour the six sets. Use Rendered mode or F12 to inspect the lamps and backplates. Each cut is a 48-frame camera move at 24 fps.

| Start frame | GLB | Set | Camera subject |
| --- | --- | --- | --- |
| 1 | 00.glb | Low Bell | Net curtains, market trays, morning ferry traffic |
| 49 | 01.glb | Cinder Loop | Night train, molded seats and red passenger straps |
| 97 | 02.glb | St. Alden | Triage beds, diagnostic stations and IV stands |
| 145 | 03.glb | Nine Locks | Sorting conveyors, freight gantries and overhead scanners |
| 193 | 04.glb | Hotel Lucent | High-altitude lounge, long bar and chandelier rings |
| 241 | 05.glb | Dawn Array | Shuttle harnesses, air lockers and pressure readouts |

The room origins are 32 metres apart. Each collection has a parent empty, five point sources, three area lights and one camera. To move an entire set, select its empty. Objects from the same finish are batched for the game and grouped in Blender. Use L over a linked part in Edit Mode and P to separate a selection. The window views are photographs. All maps are packed into the Blender file.

The six GLBs hold the set geometry, material finishes, signs, window backings and five point lights each. The Blender scene includes its own camera moves, adjusted power, area lights and compositing. Cast, handheld evidence, passing train supports, traffic streaks, moving bins and player controls run in the game. The exports keep the bins stationary. These are stage assets.

## Build and verify

Run from the V24 source folder after installing the npm dependencies. Use Python with Playwright and Blender 4.3.2. CHROME_BIN defaults to /tmp/chromium. All outputs below go to /tmp.

```sh
W24=1280 N24=3 python3 stations24_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P stations24_blend.py --
blender -b /tmp/South_Port_Interiors_V24.blend -t 2 --python-exit-code 1 -P stations24_blend.py -- --check
blender -b /tmp/South_Port_Interiors_V24.blend -t 2 --python-exit-code 1 -P stations24_blend.py -- --check --render /tmp/interior.jpg --frame 193 --width 1152 --samples 24
```

The WebGL export checks loaded maps, finite mesh buffers, vertices within the central walking aisle at body height, GLB image counts and light counts. Set GLB=0 for capture-only work. S24 restricts the run to selected room numbers, for example S24=05 for the first and last. Blender verification checks packed images, meshes, camera positions at three frames per marker, and the count of lights in every room.
