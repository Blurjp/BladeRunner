# Lantern Court · Blender set study

Open Lantern_Court_V23.blend in Blender 4.3.2 and choose Rendered mode or F12. The first camera faces the dining table and kitchen from the doorway. The animated practical lamps fade before the pilot lights in the two windows come on. The seven shots use camera markers on a ten-second timeline at 24 fps. Scrub to frame 122 to see the signal.

| Frame | Camera |
| --- | --- |
| 1 | The old apartment |
| 41 | A second cup |
| 59 | Night call |
| 76 | What was recorded |
| 98 | Both windows |
| 166 | The photograph |
| 201 | What was kept |

The set contains 702 mesh objects, 27 packed images and 11 lights. Collections 01 through 10 separate the WebGL furnishings by location and finish. Collection 11 contains the window, the two pilot lights and the photographic backing. Collections 12 and 13 hold practical lighting and the camera cuts. The kettle and cups, developer tray, wedding tin, tape machine, telephone and switchboard are in collection 14. Their parent transforms preserve the interaction pivots. They are staged in the open or examined positions for this study. The cast, live rain, harbor simulation and player-controlled investigation are in the game.

## Rebuild

Use the V23 source directory, Node with Three.js, Chromium, Python with Playwright and stock Blender 4.3.2. The first command checks clear walking lanes, finite mesh buffers, dimming and disposal. The two exports use the same game meshes that drive the WebGL scene. Set CHROME_BIN to the Chromium executable if needed.

```sh
node lantern_test23.mjs
node blendlc23.mjs /tmp/Lantern_Interior23.json
python3 props23_export.py /tmp/Lantern_Props_V23.glb
blender -b -t 2 --factory-startup --python-exit-code 1 -P blendlc23.py -- --out /tmp/Lantern_Court_V23.blend
blender -b /tmp/Lantern_Court_V23.blend -t 2 --python-exit-code 1 -P blendlc23.py -- --check
blender -b /tmp/Lantern_Court_V23.blend -t 2 --python-exit-code 1 -P blendlc23.py -- --check --render /tmp/Lantern_Court_V23.jpg --frame 1 --width 1152 --samples 30
```

The standard build packs the game JPEGs. For original-resolution surface maps, pass `--plates ../originals23` on the Blender creation command with the numbered PNGs unpacked there. The camera settings and materials are editable. Cycles defaults to 64 samples and an edge-aware compositor guided by surface normals and diffuse colors.
