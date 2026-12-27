# The Ebb Line | OpenCode handoff

Open the extracted source folder containing package.json and AGENTS.md. Copy the prompt below into OpenCode.

```text
Continue developing The Ebb Line in the existing workspace on my Windows desktop. Use E: for the project and builds. I have an RTX 4090. Work directly on the game, with Unreal Engine as the primary target. Keep the browser version working as a separate reference.

Start by reading AGENTS.md, Gannet67/README.md, Gannet67/Gannet.uproject and the current source. Identify the actual version and local changes. Preserve all my edits, original art, saves and earlier releases. The ZIP may have no .git directory. If Git is present, inspect its status and work on a local branch. Never reset or overwrite work. Keep backups of changed files outside the game tree if Git is absent. Do not push, purchase assets, change system settings or upgrade the engine unless I ask.

First milestone — prove that the existing game runs locally.

1. Locate UE 5.4, Visual Studio 2022 C++ tools, Windows SDK, Node 24 and the NVIDIA driver. Check free space and the source assets. Read the actual paths on E: and C:. Keep large project outputs on E:. If a dependency is missing, identify it precisely and continue independent work.
2. Build GannetEditor Win64 Development using Gannet67\BuildEditor.bat with the detected UE installation root. Inspect UnrealBuildTool and Saved\Logs, fix real build errors and repeat. The startup level is intentionally empty until Play. The C++ pawn builds the scene.
3. On the V72 kit, check Gannet67\Rooms, Cabin, Gate, Boulevard, Transmission and the sibling DevArt71\Bridge and Marnie folders. Run Gannet67\import_beacon72.py inside Unreal Editor. Use the editor's Python integration, never plain Python for the actual import. Check all 32 mesh assets, material slots, collision, textures and 17 audio assets. Preserve older Content. If using V71, follow its import_tenant70.py instructions and work with the four-case UE baseline. Do not mix releases.
4. Run Play in Editor or a separate game process. Back up progress and use a disposable test save before any preset. On V72 test O then Y for The Window Seat and I then Y for Half a Sunday. Test free movement, both lifts, the level 2 bridge, audio channel switching, the car, alternate decisions and save/reload. Verify the camera never clips through Marnie or lift doors. Capture the actual logs, screenshots and a repeatable 1440p baseline on my 4090. Do not claim GPU results from code inspection or mock tests.
5. Use npm.cmd ci --include=optional when dependencies are missing. Run npm.cmd test and npm.cmd run check from the project root. On V72 also run npm.cmd run check:native-story. Edit the story modules and regenerate the native graph with npm.cmd run build:native-story. Keep old choice IDs and saved paths valid. Run the standalone C++ and Python checks documented in Gannet67/README.md when possible.

Then implement an original playable story beat in the existing native world. Start with a consequence of a player's earlier choice that is visible on revisiting a room, changes an NPC's behavior, and opens a different path later. Preserve the mystery. Keep every name, sign, dialogue line, recording and UI string in English. Wire the work into interaction, collision, navigation, saves and actual gameplay. Test both outcomes.

Continue refining character performance, street density, materials, wet-road lighting and vehicle handling. Port the original Nightjar flight and cabin systems from the browser in tested increments. Use the existing models and Blender sources. Work toward cinematic neo-noir realism with original characters and assets. Profile before and after each visual change. Use the real hardware measurements to set quality levels.

Work autonomously on reversible local tasks. When blocked on an editor-only action, tell me the exact step needed and keep working on everything else you can verify. At each milestone give me a short spoiler-free update in Chinese with files changed, how to play the new content, what actually passed and what still needs testing. Start by inspecting the workspace and running the build now.
```
