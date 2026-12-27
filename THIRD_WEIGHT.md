# The Third Weight | V75

The first ferry is due at West Pier. An inspector wants a witness before the appeals clerk steps ashore. You can check the iron, read the time card or put the whole thing down and go for a walk.

## Playing on Windows

Extract the full ZIP into its own folder, such as `E:\TheEbbLine\Source75`. Open that directory in OpenCode and use [OpenCode_UE5_V75.txt](OpenCode_UE5_V75.txt). For the Unreal project, read [Gannet67/README.md](Gannet67/README.md). Use a fresh copy for preset tests.

| Action | Offline browser | Unreal Engine 5.4 C++ |
| --- | --- | --- |
| Launch | Open The_Ebb_Line_Third_Weight_V75.html locally | BuildEditor.bat, import_works75.py, Play |
| Protect a case | N then Export case, keep the JSON outside the project | Copy Gannet67/Saved elsewhere before launch |
| Start a sample, replacing progress | B then W | P then Y |
| Continue naturally | Finish Quiet Hours in S3, step away and press G | Finish Quiet Hours at the S3 upright, Tab then G |
| Enter freely | Walk through the glass doors opposite the attendant locker | Walk north from the West Pier berth and cross the road |
| Inspect or answer | E at a station, numbered choices, Escape to leave | E at a station, numbered choices, Tab to leave |
| Save in transit | N to export, import from the same menu | F5 when off a moving lift |
| Start the earlier episode | B then Q | U then Y starts Two Towels, followed by the S3 call |

In the browser, L on the street lists three stops inside the Works. Visitors can look around before the interview opens. In Unreal the workshop can be entered early, with dialogue and evidence available after the call. Once inside, stand in front of the bench. G follows the current lead. Press it again to cancel the guide. The cabinet and the desk remain accessible after the report.

Changing the browser HTML filename can change local storage access. Open the previous game and export a JSON save there before switching. Import it through N in this release. V75 reads V74 cases and validates new decisions by replaying them in order. Unreal stores its own records in Saved. Moving to another folder requires a copy of the previous native case and backup. Preserve the originals. Browser JSON and native records are separate formats.

## Contents and scope

The full source ZIP includes the C++ project, browser sources, the short and extended browser builds, Blender sources, GLBs, FBXs, textures, earlier audio, import tools and checksums. The Git branch omits exported binary assets. The archive has no Git history, packaged Windows executable or editor-generated content.

West Pier Lift Works replaces one closed facade. The building has an automatic entrance, three investigation points, shelving, a mechanical scale and a punch clock. The five previous call outcomes affect the interview and access to a second statement. Either examination order works. The four resolutions have different traces at all three stations. The venue is part of the existing street.

Alma is an original stylized character. The browser rig supports gestures and facial motion. Editable controls are retained in Blender and GLB. Unreal imports a static character, sliding gate components and state lights. The scale needle and card move in the browser. New dialogue is subtitled with no new voice recording. The Unreal project needs a Windows editor build, real import and playtest before judging performance or visual parity.

## Development checks

Run these in the root after installing Node dependencies. The final two commands require Python Playwright and a Chromium executable configured through CHROME_BIN. The first Python script substitutes a scene observer for rendering. The second captures real WebGL frames.

```powershell
npm.cmd ci --include=optional
npm.cmd run build:native-story
npm.cmd run build
npm.cmd run check:native-story
npm.cmd run check
npm.cmd test
python -B works75_test.py
python -B render75_test.py
```

See the native guide for compiler and importer checks. Run fresh production builds after changing an actor, environment, camera or story. Keep the lower numbered sources and builds intact. For a manual visual check approach from outside, watch both doors slide, leave and turn back. Verify the threshold at ground level and the protected strip of pavement between a parked car and the door. Check both instruments, Alma's hands and the last response button in portrait mode.
