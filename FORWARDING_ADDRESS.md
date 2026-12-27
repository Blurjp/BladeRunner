# The Forwarding Address | V82

A place on the overnight run has come up. Before the next collection, Eli has to work out why a father is trying to take his daughter's name off the night list.

## Play

Download [The_Forwarding_Address.html](play/The_Forwarding_Address.html) with the raw download button. Open the saved file in a WebGL 2 browser. The page includes the city and playable case. Continue from The Sounding Line with your own history, or use the separate rehearsal.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the postal sample | B then A | X then A |
| Resume a sample | B then Z | X then E |
| Return to your campaign | B then M | X then Tab |
| Follow the current lead | G | G |
| Inspect a desk | E | E |
| Move the carriage | Arrow keys or tap a plate | Left or Right |
| Punch the selected address | E or the punch button | E |
| Pick a specific reply or punch immediately | Number | Number |
| Step away | Escape | Tab |
| Clear the screen | H | H |
| View case notes while exploring | N | N |

The sample starts on the north pavement. Take the lift at North Post to Night Mail on N1. There is one usable impression in the flap. Look at the three pressure marks before choosing. After the punch, the desk stays open so you can see the paper feed. Press G to carry the file across to the hearing room. The connecting bridge is on level 2. Beacon Radio and Night Mail occupy the same side of the street on different floors.

After dispatch, use G during inspection to revisit all three desks. Look for the envelope, the slips and the pilot. Prior treatment of a private conversation changes how you can share a record.

### Keep older saves

- Export your browser campaign from N before opening a different file. The new key is ebb.market.82 and the sample key is ebb.market.82.sample. An existing V81 file can be imported from the journal. Local storage on a file URL may be separate. Preserve your original page and export.
- Browser shortcuts A, D and F in the chapter menu share the sample slot. Other earlier shortcuts can replace a campaign. Save a copy before experimenting.
- Unreal uses Gannet67/Saved/Forward82.case and Gannet67/Saved/Forward82.sample, with separate earlier slots and backups. Copy both tracks before migration. Test F5 on a landing outside a moving lift. Browser and native files use different formats.

## Develop on a Windows workstation

Use [the current OpenCode handoff](OpenCode_Forwarding_Address.txt). The primary game is Gannet67/Gannet.uproject, using Unreal Engine 5.4 C++. Keep an independent working branch on E: and preserve local art, Content, project edits, saves and previous builds.

Git contains editable source and the preview. The heavy exports from The_Ebb_Line_Source_V75.zip or an existing asset installation are required for the full native world. Stage only missing asset directories. Follow [The Sounding Line](SOUNDING_LINE.md) and [Salt Steps](SALT_STEPS.md) for V75 to V81 art and optional sound staging. Use Gannet67/import_sounding81.py when the source sets are ready. V82 reuses the existing Beacon72 tower and pilot, and builds the sorter from engine meshes at runtime. The new conversations use text. The browser pilot has procedural acting. The native pilot uses the existing static mesh.

Use the VS 2022 x64 Developer PowerShell, Windows SDK, Node 24 and Python 3. Run from the repository root. Substitute your UE installation path and inspect exit status after each command. Keep assertions enabled for the standalone tests.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:forward
npm.cmd run check:native-story
npm.cmd run check:preview
npm.cmd run test:city
npm.cmd run build
npm.cmd run check
npm.cmd test
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Needle80_test.cpp /Fe:needle80.exe
.\needle80.exe
cl.exe /std:c++17 /EHsc /utf-8 Sounding81_test.cpp /Fe:sounding81.exe
.\sounding81.exe
cl.exe /std:c++17 /EHsc /utf-8 Quay81_test.cpp /Fe:quay81.exe
.\quay81.exe
cl.exe /std:c++17 /EHsc /utf-8 Forward82_test.cpp /Fe:forward82.exe
.\forward82.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

## Verification and editing

- Edit forward82.mjs and regenerate with `node makeForward82.mjs`. Native saves use reply positions. Keep old IDs and numbers stable. The table includes the prior action, privacy, witness, selected slot, punched pocket and text at every stop. The parity test enumerates 2,448 completed paths across eight inherited contexts.
- Native code lives in Forward82.h, Sorter82.h, Towels74.h, Wake74.h and GannetGame.cpp. Forward82_test.cpp exercises replay, save corruption, slot separation and lift navigation.
- Browser files are market82.mjs, lens82.mjs, sorter82.mjs and forward82.html. Regenerate the portable page using `node makeForwardPreview82.mjs`. The preview links archived V75 dependencies. Use the full esbuild build when inherited modules change.
- testForwardCity82.mjs runs the controller and real geometry with simulated browser globals, storage and GPU submission. Test actual pixels, readability and frame time separately on desktop and mobile.
- In Play In Editor check the sample, a copy of a V81 campaign and a saved mid-case impression. Walk the N1 to S2 to N3 to N1 route both manually and with guidance. Check closed doors, wrong floors, cancellation, booth lighting, the close-up at Beacon and physical letter placement after reload. Capture the four results in a packaged Development build. Keep main and sample files independent.
