# The Ebb Line | Quiet Hours

## Play on the desktop

Open The_Ebb_Line_Quiet_Hours_V74.html in a WebGL2 browser. N opens the case journal. Choose Export case before changing chapters. To follow the story naturally, import a completed V73 case or return to The Exchange after The Window Seat. Old browser files stay in their original slots. This build uses ebb.market.74. Browser JSON and Unreal checkpoints are independent.

**To sample the new scene, press B, then Q.** This replaces the local browser slot with a sample history. Press G to walk across the level 2 bridge and use the south lift to reach Salt Terrace on 3. Choose the first option at the upright. You can step away with Escape. Return to the far left key with E. Use the numbered replies, or click them. N also lists three rooms you can revisit after filing.

B then I starts earlier at Half a Sunday. It also replaces local progress. The short edition under play/ has the same new cases. The full HTML additionally contains a Route Four region. Voices recorded for older scenes are still available. The new calls use English text, prop movement and signal lamps.

## Play in Unreal

Use the complete source ZIP, including the folders of editable meshes and sound. From Gannet67, follow README.md to build the editor and install the assets through import_sunday73.py. The importer is unchanged. The new counter is assembled by the pawn from engine shapes, lights and text. This source release has no prebuilt Windows executable.

With a disposable save, press U then Y for Two Towels or I then Y to start earlier. Press G to follow a lead. Use E for a single reply and numbers to choose. From a previously filed Sunday case, press N then 1 to answer Nell. Tab leaves the notes without taking the call.

At West Pier, use the left and right arrow keys to slide the paper through the brass punch. The lever, paper and indicator respond to the choice. Step out with F after parking. You can also make the journey on foot. After filing, press Tab and use G to tour the three rooms. Select 1 at the upright on S3 to open Quiet Hours. Tab steps away. E lets you resume at the upright.

F5 saves a Two Towels or Quiet Hours checkpoint, including the notch of the paper strip. While riding a lift, wait for the doors to open. The saved state includes your previous decisions, vehicle trim, road conditions, walking position or driving phase. A reopened conversation resumes from its last decision at the physical station. If driving assistance is active at the checkpoint, the car resumes moving on load. Use a separate copy for testing.

## Rebuild and verify

Follow AGENTS.md and Gannet67/README.md. The graph for Two Towels is generated from the browser script. Quiet Hours uses quiet74.mjs and Quiet74.h with the same conditions. Keep their order, receipt text and permission checks in sync. Run npm.cmd run build:native-story after story edits and npm.cmd run build after browser edits.

The browser checks use Python Playwright. Set CHROME_BIN to a local Chromium executable and run from the extracted root.

```powershell
python -B quiet74_test.py
python -B render74_test.py
```

The controller test runs actual movement, imports and decisions while observing the scene in place of drawing it. The render test opens the packaged browser edition, restores a deterministic location and captures actual WebGL frames. Set SHOTS to choose a destination folder. SHORT=1 selects the lighter edition. WIDTH and HEIGHT select a viewport size.

Standalone C++ tests exercise navigation, saves, ticket rules and all alternate conclusions. Python asset checks read real files and use simulated editor APIs. Native performance, asset appearance, controller input and packaging still require testing in UE 5.4 on Windows. No desktop performance estimate has been inferred from these tests.
