# Gannet Bakery · Studio assets

Open `Stage/SM_Gannet_Bakery.blend` in Blender 4.3. Press **F12** for the storefront. Select another camera in the Outliner and press **Ctrl + Numpad 0** to switch to the interior or the token press. The separate `Inez/SM_Inez_Ward.blend` uses portrait and full-length cameras. Both scenes include Cycles lighting and packed textures. Solid mode displays vertex paint only. Use Material Preview or Rendered mode to inspect signs, cloth and glass.

For a quick geometry review, open either self-contained GLB. Each FBX is a single static mesh with named material slots. Keep the PNGs and `manifest.json` in their own asset directory beside it. The FBX files contain no cameras or studio lights.

| Asset | Size in metres along Blender X, Y, Z | Triangles | Materials | Textures |
| --- | --- | ---: | ---: | ---: |
| Gannet Bakery | 10 × 9.5 × 9.11 | 90,244 | 13 | 3 |
| Inez Ward | 0.6534 × 0.3885 × 1.7169 | 93,252 | 7 | 5 |

## What is in the files

The shop is the south arcade bay from game X 22 to 32. The exporter captures the upper storey, awning, window displays, oven, counter, numbered slips, table, press and uncollected token. A 3.5 m paved strip with a curb and drainage grates gives the standalone scene a finished street edge. In the editable blend and GLB, hide both `Token13_` meshes to show the empty press. The FBX merges them into the building.

Inez uses the game's speaking cast profile 6, sampled at 1.47 seconds in a quiet pose. Her feet are at the origin and she faces Blender −Y. The export freezes the pose, facial expression and clothes. Animation, cloth simulation, speech, item pickup, weather shaders, collision and gameplay logic remain outside these static files. The oven and condenser fans are still geometry. Opening the files does not run the game.

## Coordinates and materials

The bakery floor at the centre of the door is local Z 0. The studio curb extends 0.175 m below it. The street is Blender +Y and the back wall is at Y −6. Subtract `three_origin_xyz` from a source point before mapping relative game coordinates `(x,y,z)` to Blender `(x,−z,y)`. The bakery uses source origin `(27,0.155,12.5)` and Inez uses `(0,0,0)`. Both use metres. Each FBX stores a scale of 100 and a 180° model rotation around Z. Preserve the supplied importer's axis settings to avoid applying a second conversion.

Match slots by their exact names. Read the `Paint` vertex attribute as colour, multiply it by the sRGB texture where present and use the manifest's roughness and metalness. Preserve tiled UVs on skin, tweed and hair. Use the sign atlas alpha for the cutout lettering and the glass opacity for the windows. The `light` flag and `power` control emission. GLB carries vertex colours and texture maps. Its untextured bulbs retain their painted colour but lose the vertex-driven emission used in Blender. The captured colour masks exclude the game's procedural bump and rain effects.

## Rebuild from source

Use a fresh output directory. Run these commands from the repository root with `actors65.mjs`, `shops64.mjs`, `bakehouse67.mjs` and both exporter scripts present. The build uses Node, Three.js r188, esbuild, Python with Playwright, headless Chromium and Blender 4.3.2. Set `PYTHON` or `CHROME_BIN` if the default executables are unavailable. Chromium paints the original game canvases locally. Fonts can vary between systems.

```sh
node arcade67.mjs ./Arcade67
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- ./Arcade67 --preview
node arcade67.mjs ./Arcade67 --inez
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- ./Arcade67 --inez --preview
```

Omit `--preview` to skip the five optional inspection renders. With this flag, Cycles writes PNGs into `Preview/` at 1152 × 648 with a light bilateral filter based on the diffuse colour pass. The saved blend files retain the full-resolution 1600 × 900 camera settings.

Each build reopens both interchange files in clean Blender scenes. It checks triangle counts, material names, vertex paint, UVs and the bounding box to 2 mm before writing the manifest. The GLB check also verifies textured slots and transparency. These checks cover the asset conversion. They do not measure Unreal Engine performance.
