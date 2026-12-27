# The Ebb Line | The Quiet Tenant

A small Unreal Engine 5.4 C++ project with four linked investigations, three shops and a 210 m stretch of Bell Road. The bakery, the laundry, the car, East Steps Shoe Repair and West Pier share a continuous play space. The other shopfronts are scenery. For the rest of the district use the browser release.

## Start on Windows

1. Extract the entire archive to a short, writable path such as `E:\TheEbbLine\V70`. Open the folder containing `Gannet.uproject`. Keep Stage, Inez, June, Crossing, Lesson, Vehicles, RunningGear, Boulevard, Signals, Repair, Grace, Anna, Dialogue, Source and Config in place. Studio contains the editable car rigs. Preview contains offline Blender renders. For a repository checkout see [the assembly notes](https://github.com/Blurjp/BladeRunner/blob/quiet-tenant/QUIET_TENANT.md).
2. Use a Windows installation of UE 5.4 and Visual Studio 2022 with Game development with C++, the Windows SDK and the UE-compatible MSVC toolchain. Close other copies of this project. Run `BuildEditor.bat`. For a custom engine location run `BuildEditor.bat "E:\Epic Games\UE_5.4"`. Give the build and shaders time to finish.
3. The Entry map starts empty. Choose **Tools → Execute Python Script**, select `import_tenant70.py` and inspect the Output Log. A clean run should report **27 meshes created**, eight workshop recordings and two earlier lesson clips. The script validates local input and keeps existing assets. Check any unexpected skips. On a partial import failure the script leaves previous work in place. Try a fresh extraction after resolving the error.
4. Choose **Play** and click the viewport. The pawn loads the shops, cast, street, signals, car and lights at runtime. For the repair shop immediately, use **L then Y** to replace the native case with a preset. Otherwise play through from Gannet. To begin in the shop, walk through the opening opposite the stop, then turn left at the counter or use G. At each stop, G can guide or interact. Reply with the number beside a line.

This archive contains source and assets. It requires a local editor build. Live Unreal import, compilation and playback still need testing on Windows.

## Play

| Input | In the scene |
| --- | --- |
| WASD, Shift, mouse or arrows | Walk, hurry and look |
| G | Walk or drive to a lead, interact on arrival or cancel assistance |
| F | Approach and board the car, or step out at rest |
| WASD and Space in the car | Accelerate, reverse, turn and brake. Steering, braking or throttle interrupts assistance |
| 1, 2, 3 in the car outside dialogue | From a parked bay drive to Gannet, East Steps or West Pier |
| C, V | Change driving view or switch trim at rest |
| T | Recover the car at Gannet with the case intact |
| E | Talk, inspect, advance a single reply or read closing notes |
| 1 to 5 | Select the numbered reply |
| M | Replay the current recorded line in the car or the workshop |
| Tab | Leave a conversation without advancing |
| Z | Switch window light and tyre grip between wet night and dry morning |
| H | Hide or show the display |
| B | On foot with the car parked at Gannet, start the 90-second camera test. Press again to cancel |
| J then Y, K then Y, L then Y | Replace progress with a preset at Pearl, the night hire or East Steps. N cancels |
| R then Y | Begin again with the bakery case. N cancels |

The native story starts with the browser bakery preset. Interviews outside the street arrive by telephone. June meets you in the laundry here, and in the lunch hall in the browser. The two driving-lesson channels and eight workshop lines have English audio in the full package. Other lines use text.

The shop includes a counter, a wall of shoe cabinets and two inspection stations. The actors, boot and key use fixed poses in this native scene. The browser version drives the web rigs and changes the props during play.

The car uses separate spinning wheel assemblies, front steering, brake lights, scripted suspension and a kinematic steering model. The road has fixed limits. Assistance requires a marked berth, aligned within 2 degrees, 32 cm along the road and 24 cm across. T recovers if you miss a berth. Native people and signal geometry are static. Use the browser for moving evidence, live traffic, weather particles, the aircraft and the elevators.

Each choice saves an ordered list of replies in `Saved/Tenant70.case`. Returning starts on foot near the last confirmed berth or outside the shop during The Quiet Tenant. At the first launch without a new save the project can read `Saved/Night69.case` or `Saved/Crossing68.case` from the same directory. It never writes to the older file. An unreadable file is protected until an explicit restart. Browser JSON uses a separate format.

## Repeatable 1440p test

1. Build and import all 27 meshes. After saving, close the editor. Run `Run1440.bat` or supply the engine directory as above. This launches the editor binary in game mode. The launcher requests a 2560 × 1440 window with 100% render scale, no dynamic resolution, an uncapped frame rate and VSync off. Verify the actual resolution and settings on the machine. Use the same car, lighting, driver, screen mode and quality settings each time. Keep the window focused.
2. Wait for shader work to settle. With the car at Gannet and the player on foot press **B** once. The HUD clears for three matching 30-second passes from Inez past the counter, through the bakery door, around the parked car and across the street to the laundry rail and the ticket slot. The camera returns to the same walking position without changing any choices. **B** cancels an active run without writing it.
3. After the completion notice, use Python 3.10+ in this folder. `py -3 report67.py` reads the newest session under `Saved/GannetPass`. For a specific run use `py -3 report67.py "Saved/GannetPass/<id>"`. Add `--json` for every hitch. The three CSV files are written after the last pass, keeping disk writes outside the measured route.

Time is the interval between successive game ticks on the platform clock. It includes stalls and can include scheduling, driver and editor overhead. It is not a GPU timing or a direct count of frames displayed. The first traversal is a reference within this process. Suggested acceptance criteria for **each repeat** are a mean of 60 FPS or higher, p95 at most 16.7 ms, p99 at most 25 ms and no interval reaching 50 ms. Use the station and elapsed columns to find where a repeat slowed down. This small scene cannot predict performance for an entire city.

## Portable checks

```sh
g++ -std=c++17 -O2 Verify67.cpp -o check69
./check69
g++ -std=c++17 -O2 Drive69_test.cpp -o drive69
./drive69
g++ -std=c++17 -O2 Journey69_test.cpp -o trip69
./trip69
g++ -std=c++17 -O2 Tenant70_test.cpp -o workshop70
./workshop70
python -B import_steps70_test.py .
python -B import_tenant70_test.py
python -B import_boulevard69_test.py --root .
python -B import_lane68_test.py
python -B import_road69_test.py Boulevard
python -B import_wheels69_test.py --rig RunningGear --vale Vehicles
python -B import_gannet67_test.py Stage
python -B report67_test.py
```

The checks restore the shared reply graph at every reachable node, exercise all 368 night-hire response sequences from the preset, replay 456 workshop histories, validate 342 walking routes and evaluate camera clearance at 10 ms intervals. The road tests read actual exported geometry. Python tests use simulated editor calls. The timing tests use synthetic data. These checks run independently of the Unreal Editor.
