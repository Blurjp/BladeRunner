# The Ebb Line • Flight Deck

Unpack the entire archive and open **index.html** in a modern browser. Choose an aircraft, drag to orbit, and use the wheel or pinch to inspect details. The right-hand image opens its original Higgsfield frame. Numbered buttons switch between source frames. **Save GLB** retrieves the corresponding 3D asset. The viewer works offline. The fallback views are rendered from reimported GLBs.

The nine aircraft use parametrically constructed meshes. Their silhouettes and material choices were interpreted by eye from existing concept art. The frames show partial views or distant silhouettes in several cases, so details beyond the frame, scales, markings and mechanisms are original design choices. The original stills appear in the comparison viewer only. They are not projected onto the aircraft.

| File | Model | Source frames | Length × width × height [m] | Triangles | Animated assemblies |
| --- | --- | --- | --- | ---: | --- |
| 00.glb | Nightglass | 19/16, 21/19 | 8.03 × 6.48 × 2.17 | 18,600 | Four duct rotors |
| 01.glb | Hail | 21/6, 22/0, 21/0, 20/2 | 7.09 × 4.39 × 3.09 | 16,004 | Four side fans |
| 02.glb | Regent | 24/16 | 24.90 × 8.90 × 9.92 | 39,374 | Twin pushers |
| 03.glb | Cardinal | 22/2, 21/20 | 14.15 × 14.52 × 5.36 | 13,328 | Twin bypass fans |
| 04.glb | Foundry | 22/3 | 17.00 × 11.97 × 5.45 | 30,064 | Four axial compressors |
| 05.glb | Argent | 22/1, 21/1, 25/4 | 23.58 × 8.71 × 9.73 | 36,450 | Twin pushers |
| 06.glb | Isobar | 22/5, 21/5 | 9.15 × 9.15 × 14.91 | 32,364 | Two duct rotors and wind cups |
| 07.glb | Osprey | 21/2, 21/18 | 15.45 × 11.94 × 4.85 | 10,396 | Main and anti-torque rotors |
| 08.glb | Gannet | 21/8, 24/14 | 14.27 × 13.29 × 5.04 | 16,444 | Four lift rotors |

**19/16** denotes `visuals19/16.jpg`. The other references follow the same convention. The manifest `fleet.json` records the sources, mesh counts, dimensions and file digests.

## Blender and glTF

Import a GLB using Blender’s glTF 2.0 importer. Each file contains its surface textures, technical signs, vertex colors and a four-second **In service** mechanical loop. Keep the vertex colors when transferring materials. Glass uses a stylized reflection map. The scene stores exterior geometry and moving assemblies. The gameplay code handles navigation and collisions separately.

The companion **Flight_Deck_V28.blend** has a bay for each model. Open it in Blender 4.3.2, go to frame 1, 9, 17, 25, 33, 41, 49, 57 or 65, then render with F12. The first nine collections contain individual aircraft, followed by cameras, bays and lighting. Each named root moves an entire aircraft. The **Isobar lift envelope** group can be hidden or separated from the instrument gondola. The preview timeline runs from frame 1 through 96 at 24 fps. The loop returns to the first pose at frame 97. Remove the camera markers to hold one view throughout playback.

## Game integration

`airframe28(index)` accepts indices 0–8 and returns `root`, `width`, `length`, `height`, `step` and `dispose`. Add the root to the Three.js scene. Its local floor is Y = 0, up is +Y, and forward points toward −Z. Call `step(seconds, throttle)` every rendered frame. Throttle is clamped to [0, 1]. Call `dispose()` to remove the root and free its resources. On Isobar, `root.setEnvelopeAttached(false)` hides the detachable assembly and `true` restores it. Nominal dimensions always include the envelope.

## Rebuild from the game repository

Use the project’s Node dependencies, Python with Playwright, Chromium and Blender 4.3.2. The scripts use `/tmp/air28` for output. Set `CHROME_BIN` to the browser executable if needed.

```sh
node airframe28_test.mjs
python3 airframe28_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P airframe28_blend.py --
blender -b /tmp/air28/Flight_Deck_V28.blend -t 2 --python-exit-code 1 -P airframe28_blend.py -- --check --render /tmp/air28/final --width 800 --samples 12
python3 airframe28_sheet.py
python3 airframe28_pack.py
```

The test exercises each aircraft for 160 steps, checks the rotor sweep, normals and triangle indices, and confirms that cleanup releases each resource once. The exporter compares triangle counts, bounds and animation channels after GLB reimport. The Blender check reopens the saved study, checks the packed maps, and verifies all 27 moving assemblies and nine camera cuts. The packer opens every reference and aircraft in Chromium before checking the archive.
