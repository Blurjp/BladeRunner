# Rain Market | Gannet to Pearl

The Windows project keeps its original **Gannet67** folder and module name so existing toolchains still recognise it. Use the complete V68 archive for a clean build. See [project setup and controls](Gannet67/README.md) before running the importer.

## Scene inventory

| Folder | Geometry | Material slots | Texture PNGs |
| --- | ---: | ---: | ---: |
| Stage | Gannet Bakery, 90,244 triangles | 13 | 3 |
| Inez | Inez Ward, 93,252 triangles | 7 | 5 |
| Crossing | Pearl Laundry and roadway, 85,330 triangles | 20 | 4 |
| June | June Blake, 96,454 triangles | 5 | 3 |
| Vehicles | Vale Cinder, Patrol and Meridian | 37 total | Vertex paint |

Each static model has a Blender scene, a GLB and an FBX. Open a blend in Blender 4.3 with Material Preview or Rendered shading for signage and paint. Preview contains five original bakery and Inez views, three laundry views and two June views. These are Blender Cycles inspection renders. The Unreal project has a separate camera and lighting setup.

The stage and crossing use the same doorway pivot at world (27, 0.155, 12.5) in browser metres. In Unreal the street extends toward negative Y from the bakery. The car is placed at (130, −665, −14) cm on the lower road surface. A padded collision outline leaves a crossing on its west side. Watch the door frames and the curb when testing real character clearance. All three coupes use the same envelope and a shared display position.

## Build the asset set

Run from the source repository with the locked Node modules, Python, Playwright, Chromium and Blender 4.3.2. Set CHROME_BIN if the exporter cannot find Chromium. Use a fresh output folder. The utilities use actual game geometry and painted labels. Font availability can affect atlas rasterisation.

```sh
npm ci
OUT="$PWD/Studio68"
node arcade67.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --preview
node arcade67.mjs "$OUT" --inez
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --inez --preview
node arcade67.mjs "$OUT" --june
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --june --preview
node lane68_export.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P lane68_blender.py -- "$OUT" --preview
node vale66.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P vale66_blender.py -- "$OUT"
python -B Gannet67/import_lane68_test.py --root "$OUT" --arcade "$OUT" --june "$OUT" --vale "$OUT"
python -B makeLesson68.py "$OUT"
node makeCrossing68.mjs --check
```

Copy Stage, Inez, June, Crossing, Vehicles, Lesson and optionally Preview from Studio68 into Gannet67. Keep `import_vale66.py` and `frametime66.py` adjacent to the project or in the parent folder. The release archive includes them. Use `import_lane68.py` to install all seven meshes in the editor. Leave the manifest beside each model. Inspect the editor log if an existing path causes a skip. The Lesson builder uses FFmpeg to decode the two in-game channels from voices68.mjs into mono 32 kHz WAVs. It will refuse to overwrite a file. Only the two lines of the driving lesson have voice work. The still models do not include browser effects such as the temporary reader, rain shader, moving evidence, pedestrian animation or audio.

## Engineering checks

The converter reopens the interchange files in Blender and validates their geometry and materials. The importer tests use real manifests and mocked editor calls. The standalone C++ verifier shares the decision graph, walkable bounds, guide and timed camera path used in the project. These checks cannot detect an Unreal build error, a renderer issue or a driver-specific frame drop. Measure the Windows 1440p run separately and retain the three raw CSV files for comparison.
