# The Ebb Line · Elevated service

Three sections of the railway in High Water, built in metres. These studies use the same meshes, bogie steering and curved running paths as the airborne city. They include two opposing four-car electric trains at each station. The trains are visible traffic, with no boarding interaction in this chapter.

| Line | Building | GLB | Principal design plates |
| --- | --- | --- | --- |
| 09 | SP 05 · Sump Junction | Sump_Junction.glb | visuals21/22.jpg and visuals25/1.jpg |
| 16 | SP 14 · Cinder Loop | Cinder_Loop.glb | visuals24/13.jpg and visuals22/0.jpg |
| 07 | SP 11 · Meridian Rail | Meridian_Rail.glb | visuals20/4.jpg and visuals22/4.jpg |

The existing Higgsfield concept frames informed the lattice trusses, industrial arches, windows and lights. The track and rolling stock are original modeled interpretations. Passenger silhouettes are window textures. The frames in the archive show isolated assemblies rendered with the game's lens, rain and study lighting.

## In the game

Use **High Water → M**, select one of the three station names, then choose **Match reference**. Fly around the bridge or land and walk under the arches. Two services run on opposite tracks, with each direction repeating every 22 seconds. Only the two outer tracks at Sump Junction carry trains, leaving the higher central opening clear for small craft.

## In a 3D editor

Each GLB is a self-contained Y-up study with a 16-second animation named **Opposing services**. Viewers without animation support show the first pose. The exported clips sample a finite section on each side of the station with offsets chosen to frame the passing trains together. The game continues the two approaches along avenue medians and streams additional departures as the player travels.

In the companion **Rail_Service_V29.blend**, the three studies occupy separate collections. Press Space to play the timeline in camera view. Each station has a wide shot and a moving close-up. Use the following frame numbers for the camera cuts at 24 fps.

| Section | District | Crossing |
| --- | ---: | ---: |
| Sump Junction | 1 | 145 |
| Cinder Loop | 385 | 529 |
| Meridian Rail | 769 | 913 |

## Reproduction

Run from the source root with the project's Node packages installed, plus Python Playwright, Chromium and Blender 4.3.2. Set CHROME_BIN to the browser executable if it differs from /tmp/chromium.

~~~sh
node viaduct29_test.mjs
python3 viaduct29_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P viaduct29_blend.py --
blender -b /tmp/viaduct29/Rail_Service_V29.blend -t 2 --python-exit-code 1 -P viaduct29_blend.py -- --check
~~~
