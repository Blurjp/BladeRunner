# The Ebb Line · Rain Check

The Carillon night bus serves six districts. Each stop has a wind-driven rain instrument on the left and a direct line to dispatch on the right. The shelter displays a transfer diagram and a local two-colour poster.

| GLB | District | Roof detail | First Blender frame |
| --- | --- | --- | --- |
| 00.glb | Pier Six | Marine funnels | 1 |
| 01.glb | Carillon | Chime pipes | 97 |
| 02.glb | Glasshouse | Glazed ridge | 193 |
| 03.glb | Rooftop | Extractor vents | 289 |
| 04.glb | Juniper | Lifeboat hoops | 385 |
| 05.glb | Meridian | Cinema marquee | 481 |

## Use the models

Open any of the GLBs in a viewer with support for glTF animations and punctual lights. Each is a self-contained set with a four-second inspection animation at 24 fps. The rain needle moves, the wind cups turn, the dispatch lamp rotates and the call button travels 27 mm. The game drives these parts in response to the investigation.

The central shell faces +Z in glTF. Its origin is at the centre of the base, with a 6.6 × 2.2 m footprint. The instruments sit at X = −5 m and +5 m. Reserve a 0.52 m radius around each. Keep the curb at Z = 1.55 m open for witnesses. Geometry is grouped by finish and moving part. Each location uses 10 exported meshes. WebGL adds two transparent draws for glow and contact darkening.

The companion file Weather_Stops_V27.blend contains six collections. Play frames 1–576 for six camera moves at 24 fps. Each collection has a parent empty, a reflective ground plane, two practical lights and three studio lights. Choose Rendered mode to view the reflections. The GLBs omit this studio floor and lighting rig. All textures are packed. This study contains the street sets and machinery. The game supplies people, dialogue and weather.

## Rebuild from game source

Use the game dependencies and restored assets. The export scripts need Python Playwright and Chromium. Set CHROME_BIN if Chromium is outside /tmp. Run from the source root with Blender 4.3.2 on PATH.

~~~sh
WS27=864 NS27=4 python3 shelter27_export.py
python3 shelter27_sheet.py
python3 shelter27_sheet.py --detail --output /tmp/shelter27/Details.jpg
blender -t 2 -b --factory-startup --python-exit-code 1 --python shelter27_blend.py --
blender -t 2 -b /tmp/shelter27/Weather_Stops_V27.blend --python-exit-code 1 --python shelter27_blend.py -- --check
~~~

The exporter checks the interactive footprint and animation samples before saving each GLB. The final Blender command reopens the packed scene and checks all 24 moving parts at multiple frames.
