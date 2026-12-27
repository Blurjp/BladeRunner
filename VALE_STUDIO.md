# Vale 66 | Vehicle studio

The three street cars from *The Ebb Line* are available as editable Blender scenes, GLB previews and static FBX meshes. The browser game animates wheel and aero parts in real time. These exports capture one parked pose.

| Vehicle | Length × width × height, m | Triangles | Named finishes |
| --- | --- | ---: | ---: |
| Cinder | 5.3648 × 2.1000 × 1.3941 | 87,748 | 12 |
| Meridian | 5.3500 × 2.1000 × 1.4420 | 80,506 | 12 |
| Patrol | 5.3648 × 2.1000 × 1.6438 | 88,320 | 13 |

## Open in Blender

1. Extract the archive. Keep `import_vale66.py` beside the `Vehicles` folder. The folder contains `manifest.json` and three formats for each `SM_Vale_*` model.
2. Open a `.blend` file in Blender 4.3.2. Use the Outliner to select a wheel assembly, an aero mount or another pivot. The scene retains the local transform hierarchy.
3. For painted surfaces, choose Solid shading with **Color → Attribute** on the active `Paint` layer or use Material Preview. Each material reads its colour from the mesh. The GLB is useful for inspection in a viewer that supports vertex colours.
4. The FBX joins the parts into one vehicle with separate material slots. Use the Blender source when preparing articulated wheels or a new driving rig.

## Optional Unreal Engine 5.4 import

**Verification status**  Blender 4.3.2 reimported the FBX and GLB files. The Python helper passed syntax and mock content-browser tests. A live Unreal Editor import and rendered material comparison remain unverified.

1. Open a writable UE 5.4 project. Enable **Python Editor Script Plugin** and **Editor Scripting Utilities** under Plugins. Restart the editor if prompted. Use the classic FBX importer and the standard material pipeline.
2. Wait for project and asset discovery to finish. Run **Execute Python Script** in the editor and select the extracted `import_vale66.py`. You can also use the full-editor command below with the editor closed and the paths adjusted.
3. Check the Output Log for `Vale 66 | complete | 3 created | 0 skipped` on a clean import. After shaders finish compiling, open **Content → Ebb → Vale66**. Place one mesh in a test level and inspect it under both a skylight and a low side light.
4. At scale 1 the width should read 210 cm. Confirm that the vehicle faces +X, that its paint is coloured and that the lamps glow. Verify the named finishes on the rear trim and wheel rims. If the vehicle is white, inspect the imported vertex colours and the assigned material's vertex-colour connection.

```bat
"C:\Program Files\Epic Games\UE_5.4\Engine\Binaries\Win64\UnrealEditor.exe" "D:\EbbLine\EbbLine.uproject" -ExecutePythonScript="D:\Vale66\import_vale66.py"
```

The helper writes only to `/Game/Ebb/Vale66`. It creates three static meshes, six material parents and 37 instances grouped by vehicle. It never opens, places actors in or saves a level. Each vehicle has independent settings. If its mesh or any planned material already exists, that vehicle is skipped in full. This also protects hand-edited finishes on a repeat run. An interrupted import may leave a partial set. Inspect the first warning and use a clean project for a fresh import.

The importer reads the FBX model transform, which carries the metre-to-centimetre scale and a half-turn from export. It checks dimensions within 2 cm and matches names in either slot-name field. It feeds mesh vertex colours to base colour, sets roughness and metallic from the manifest, chooses a coated parent for lacquered paint, and multiplies lamp colour by 2.2 for emissive output. Unreal may quantize intense vertex colours. The glazing uses an opaque smoked finish. There are no image maps, animated lamps, lightmap UVs, collision bodies, vehicle physics or drivable Blueprints in this asset set.

Epic's [Python setup guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python?application_version=5.4) and [FBX static mesh options](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/FbxStaticMeshImportData?application_version=5.4) describe the editor workflow.

## Rebuild from the source repository

The archive already contains the exports. To regenerate them from a checkout containing `vale66.mjs`, use Node.js 24, Blender 4.3.2 on PATH and Python 3.11. Run these shell commands at the repository root with an unused output directory. The Blender step starts with a blank scene and rewrites the named files under that output directory.

```sh
npm ci
node vale66.mjs "$PWD/Vale66"
blender -b --factory-startup --python-exit-code 1 -P vale66_blender.py -- "$PWD/Vale66"
python -B vale66_test.py "$PWD/Vale66/Vehicles"
```

The Blender pass verifies dimensions and vertex-colour presence in both interchange formats, plus FBX triangle counts and slot names. The final command checks the importer's material mapping, name collisions, unit validation and repeat runs against a simulated editor using the actual generated manifest. To distribute the outputs, place `import_vale66.py` and this guide alongside `Vale66/Vehicles` inside the archive.
