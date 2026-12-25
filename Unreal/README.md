# The Ebb Line • Night crossings

A source project for **Unreal Engine 5.4 on Windows x64**. The first route takes Eli in the Petrel above the docks to Lantern Garage. Six investigations from the English game use their original world addresses, props, sound clips and decisions. You can visit them in any order.

## Open the full bundle

1. Extract the whole archive to a writable location, for example `D:\EbbLine`. Keep `Raw`, `Config`, `Tools` and `Source` beside `EbbLine.uproject`. The source folder alone in the browser project lacks the heavy `Raw` assets.
2. Use Unreal Engine **5.4.x** with its Windows C++ toolchain and Visual Studio 2022 Game development with C++ workload, MSVC and a Windows SDK. This target uses DirectX 12, shader model 6, Lumen GI and reflections, mesh distance fields, virtual shadow maps and TSR. The editor Python and Editor Scripting Utilities plugins are enabled in the project.
3. From a Command Prompt in this folder, run `BuildEditor.bat`. It defaults to the launcher install in Program Files. For a different location, run e.g. `BuildEditor.bat "D:\Epic\UE_5.4"`. This builds the Development Editor target and opens the project. You can also generate Visual Studio project files from the uproject and build EbbLineEditor, Development Editor, Win64.
4. Wait for initial shader compilation. The empty Entry map is intentional. In the editor choose **Tools → Execute Python Script** and select `Tools/import_ebb.py`. Watch the Output Log for `EBB | READY`. Wait for asset imports, distance fields and shaders to finish. The script writes only to `/Game/Ebb`, leaving the open map alone. It reuses existing meshes, WAVs and textures and rebuilds the supplied material graphs and instance settings on a repeat run. Use a fresh extracted project if you are replacing sources.
5. Use **Play** in the viewport for a single local player, then click the viewport. The pawn builds the city at runtime. Hold Shift and press F1 to release the cursor. Esc ends the session.

The importer targets the 5.4 FBX path. Later Interchange defaults may change naming or material order. If validation reports an error, read the first offending asset in the Output Log before starting Play. The project contains no precompiled binaries or imported uassets. No Blender, Node.js, separate service credentials or API credits are required to open the full archive.

## First flight and investigation

- Start with **X** to fly the guided climb, crossing and approach. Let the craft descend over the landing mark, then press **E**. **Tab** selects a different destination. Manual steering cancels route assist.
- **W/S** control thrust. **A/D** turn. **R/F** raise and lower altitude. **Shift** boosts. **Space** brakes. **C** switches to forward view. **V** repeats the transmission. To land manually, approach the selected roof at about 103 m altitude with horizontal speed below 52 km/h.
- Walk with **WASD**, look with the mouse or arrow keys, hold **Shift** to hurry. **Q** and **T** play the two follow-up answers. **V** replays the witness. Follow the amber marker to the named exhibit.
- Use **E** near the exhibit, read the evidence and press **1**, **2** or **3**. A correct inference opens two filing choices. Press **1** or **2** to record one. The marker then points back to the entrance, where **E** boards the Petrel. The system selects another unfiled case. Decisions persist until Play ends.

## Contents and validation

- Seven static FBXs consolidate 8,607 visible mesh parts into 511,532 triangles and 163 material slots. The six stops are Lantern Garage, The Orison, Kestrel Roof, Holloway Bakehouse, Sump Junction and Northglass. The Petrel spans 7.45 m nose to tail. All geometry is Z-up in centimetres on disk. Disable FBX scene and unit conversion when importing manually.
- Two generated master materials drive 163 slot instances and eight city finishes. The archive carries 50 distinct image maps and 42 mono 24 kHz PCM clips. The material data translates Blender base colour, roughness, metal and emissive values. Some complex Blender shaders are simplified.
- Blender 4.3.2 reimported all seven FBXs into clean scenes and verified triangle counts, bounds, material names, UV layers and mapped images. See `Raw/RoundTrip.json`. A 10 cm grid search found a walk from each entrance to within 1.7 m of its exhibit. The audio checks validated the 42 WAV headers and lengths. See `Raw/RouteChecks.json`. A standalone C++ check compiled the embedded investigation data and executed 120 simulations of the shared route-assist step, covering all 30 ordered pairs at four time steps. This checks altitude and stopping distances separately from Unreal input and graphics.
- **Engine verification remains open.** Unreal Editor and its build tool were unavailable during assembly. The editor importer, C++ module, Play session, lighting and frame rate need a real UE 5.4 run. The data and Blender checks do not certify them.

## Scope of this port

The source streams a 7 × 7 grid of 420 m city sectors around the craft, with 16 seeded towers per sector, moving background air lanes and six authored roof locations. The grid repeats an architectural vocabulary as you travel. It has no claim of unlimited unique content. Entry switches to a static local set with first-person exploration, 57 point lights across the locations and 83 authored collision rectangles. Flight impact uses swept samples against tower and dock bounds, rebound and camera vibration. Sets and craft are baked at a single pose. This build omits the browser campaign beyond these six cases, animated characters, articulated flight surfaces, crowd AI, destructible meshes, persistent saves and cinematics.

## Rebuilding the raw files from the V22 source tree

Only needed to change the assets. Run from the complete browser source root with its JS dependencies, recordings, Blender 4.3.2, Python, Node.js and FFmpeg installed. Use an empty output directory and replace OUTPUT below with its absolute path. The self-contained archive already has the results.

```text
blender -b --factory-startup --python-exit-code 1 -P nightstage21.py -- OUTPUT/Rooms.blend
blender -b --factory-startup --python-exit-code 1 -P petrel19.py -- OUTPUT/Ship.blend
blender -b --factory-startup --python-exit-code 1 -P Unreal/Tools/export_stages.py -- OUTPUT/Rooms.blend OUTPUT/Ship.blend OUTPUT/Raw
node Unreal/Tools/routes.mjs OUTPUT/Raw
python Unreal/Tools/compile_routes.py OUTPUT/Raw
blender -b --factory-startup --python-exit-code 1 -P Unreal/Tools/verify_stages.py -- OUTPUT/Raw
```

Copy the generated Raw directory beside the uproject. The route compiler also refreshes `Source/Ebb/EbbCases.inl`. For a standalone data check in the Unreal directory, compile `Tools/check_cases.cpp` with a C++17 compiler and run it.

## Epic documentation

[Unreal 5.4 Windows toolchain](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine?application_version=5.4) · [Python scripting](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python?application_version=5.4) · [FBX import settings](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/FbxStaticMeshImportData?application_version=5.4) · [Material editing](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/MaterialEditingLibrary?application_version=5.4)
