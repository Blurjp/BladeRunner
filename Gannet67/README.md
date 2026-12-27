# The Ebb Line | Gannet and Pearl

A small Unreal Engine 5.4 C++ project for playing **The Thirteenth Place** and **Borrowed Sleeves** on foot. Cross from a bakery to a laundry, passing a parked coupe. The accessible strip is 10 metres wide by 37 metres long before wall and body clearance. The browser release has the rest of the district.

## Start on Windows

1. Extract the whole studio archive to a short writable path such as `D:\Ebb`. Open the folder containing `Gannet.uproject`. Leave `Stage`, `Inez`, `June`, `Crossing`, `Vehicles`, `Lesson`, `Source` and `Config` in place. For a repository checkout follow [the assembly notes](https://github.com/Blurjp/BladeRunner/blob/borrowed-sleeves/CROSSING_STUDIO.md).
2. Use a Windows installation of UE 5.4 and Visual Studio 2022 with Game development with C++, the Windows SDK and the UE-compatible MSVC toolchain. Close other copies of this project. Run `BuildEditor.bat` from a command prompt. With a custom engine location run `BuildEditor.bat "D:\Epic\UE_5.4"`. Allow time for C++ and shaders. The project enables the Python and Editor Scripting Utilities plugins.
3. The initial map is intentionally empty. In the editor choose **Tools → Execute Python Script** and select the adjacent `import_lane68.py`. Inspect the Output Log for **Pearl 68 | Voice clips | 2 created | 0 skipped** and **Pearl 68 | Finished | 7 created | 0 skipped** on a fresh project. The script creates seven meshes plus textures and materials under `/Game/Ebb/Gannet67` and `/Game/Ebb/Vale66`. It skips a model if any of its target paths is occupied. On a partial failure check the log first. A fresh extraction is a safe way to retry. The importer does not erase existing work.
4. Wait for shaders, then choose **Play** in the Entry map. Click in the viewport. The pawn creates the two shops, Inez, June, one car, camera and lights at runtime. The editorial camera and lights in the Blender files are independent.

The archive is source and assets. It contains no compiled Windows game, binary map, cached shaders or machine measurements. UE compilation, import and rendering still require verification on a machine with the editor.

## Play

| Input | In the scene |
| --- | --- |
| WASD, Shift, mouse or arrows | Walk, hurry and look |
| G | Walk to the next lead. Press G again or move manually to cancel |
| V | Switch between parked Cinder, Meridian and Patrol |
| E | Talk, inspect, advance a single reply or read the closing notes |
| 1 to 5 | Select the numbered reply |
| M | Replay the recording on a voiced line at the car |
| Tab | Step out of an interview without advancing it |
| Z | Change the daylight through the window |
| H | Hide or show the display |
| B | From free movement, start the 90-second camera test. Press again to cancel |
| J then Y | Replace the current case with a preset start at Pearl. N cancels |
| R then Y | Replace the current case and begin again. N cancels |

Walk straight in, then turn right toward Inez. The lower-left distance and direction lead to the current interaction. This slice uses the same preset past as **B → 6** in the browser. Stay with the case to bring choices across the street. **J then Y** uses the same earlier decisions as the browser's **B → 7**. The two cases share eleven stops. Off-site interviews arrive as text at the bakery window and bench. June meets you in the laundry for the local adaptation. The browser uses the lunch hall on level 2. Two original spoken takes play at the parked car as you find their respective channels. The Lesson folder is optional for text-only play. All other dialogue uses English text.

The buildings, props, actors and cars in this project are static meshes. Navigation, local lights, cameras, dialogue, choices and their consequences run in C++. For the animated gestures, changing evidence, actual driving, weather, aircraft, lifts and individual addresses, use the browser build.

Each decision saves an ordered list of replies in `Saved/Crossing68.case`. The next run begins on the pavement of the active chapter with the last decision restored. Older Gannet67 files are left alone. An unreadable save is protected until an explicit restart. This file is local to this project and separate from browser JSON.

## Repeatable 1440p test

1. Build and import all seven meshes. After saving, close the editor. Run `Run1440.bat` or supply the engine directory as above. This launches the editor binary in game mode. The launcher requests a 2560 × 1440 window with 100% render scale, no dynamic resolution, an uncapped frame rate and VSync off. Verify the actual resolution and settings on the machine. Use the same car, lighting, driver, screen mode and quality settings each time. Keep the window focused.
2. Wait for shader work to settle. While walking freely press **B** once. The HUD clears for three matching 30-second passes from Inez past the counter, through the bakery door, around the parked car and across the street to the laundry rail and the ticket slot. The camera returns to the same walking position without changing any choices. **B** cancels an active run without writing it.
3. After the completion notice, use Python 3.10+ in this folder. `py -3 report67.py` reads the newest session under `Saved/GannetPass`. For a specific run use `py -3 report67.py "Saved/GannetPass/<id>"`. Add `--json` for every hitch. The three CSV files are written after the last pass, keeping disk writes outside the measured route.

Time is the interval between successive game ticks on the platform clock. It includes stalls and can include scheduling, driver and editor overhead. It is not a GPU timing or a direct count of frames displayed. The first traversal is a reference within this process. Suggested acceptance criteria for **each repeat** are a mean of 60 FPS or higher, p95 at most 16.7 ms, p99 at most 25 ms and no interval reaching 50 ms. Use the station and elapsed columns to find where a repeat slowed down. This small scene cannot predict performance for an entire city.

## Portable checks

```sh
g++ -std=c++17 -O2 Verify67.cpp -o check67
./check67
python -B import_lane68_test.py
python -B import_gannet67_test.py Stage
python -B report67_test.py
```

The C++ test exercises the same path bounds and reply graph used by the pawn. It checks every linked decision sequence for this preset, restores progress at each step, walks 156 directed routes through the collision plan and checks camera clearance at 10 ms intervals. Import tests read the real manifests through a mock editor API. Report tests use synthetic timing data. None of these tests launch the Unreal Editor.
