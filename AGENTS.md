# The Ebb Line | Developer handoff

Open the directory containing this file and package.json in OpenCode. Read OPENCODE_START.md for the local handoff. Gannet67 is the primary Unreal Engine 5.4 C++ project, now V72 with The Window Seat and the optional Half a Sunday. The separate offline browser edition is V71, The Window Seat. Keep player-facing text, characters, voices and signage in English. Preserve existing story and save compatibility.

## Start on Windows

Extract the source kit to a new folder such as E:\TheEbbLine\Source72. Leave existing releases and saves in place. Start native work with Gannet67/README.md, BuildEditor.bat and import_beacon72.py. The Windows scripts under Gannet67/Windows are legacy V70 packaging sources. Launch The_Ebb_Line_Window_Seat_V71.html directly to play offline from the kit. Source builds use Node.js 24 with npm. Install dependencies from the lockfile once in this folder. Use the following commands in PowerShell. Build_Game.cmd can install the dependencies and launch the rebuilt browser version.

```powershell
npm.cmd ci --include=optional
npm.cmd run build
npm.cmd run check
npm.cmd run check:native-story
npm.cmd run test:chapter
npm.cmd test
Start-Process .\The_Ebb_Line_Window_Seat_V71.html
```

The Node test runner discovers the V63 through V72 test files without relying on Unix shell globs. The browser test harnesses are separate. See WINDOW_SEAT.md.

## Development map

| Change | Start here |
| --- | --- |
| Story branches and eligibility | window71.mjs, tenant70.mjs, green69.mjs |
| Save import, controls, guided travel | market71.mjs |
| Dual-channel recorder and captions | deck71.mjs, speech71.mjs, takes71.mjs |
| Scene, camera, lighting | lens71.mjs |
| Actor mesh, gestures, recorder and skybridge | mariner71.mjs, bridge71.mjs |
| Lift routes and collision | passage71.mjs, passage65.mjs, lifts65.mjs, towers65.mjs |
| Browser shell and release build | window71.html, packWindow71.mjs |
| Half a Sunday and native story build | sunday72.mjs, makeBeacon72.mjs, npm.cmd run build:native-story |
| Native lifts, landings, recorder | Gannet67/Source/Gannet/Lift72.h, Lift72Walls.inl, Recorder72.h, GannetGame.cpp |
| Native tower assets and audio | towers72_export.mjs, towers72_blender.py, boulevard69_blender.py, makeTransmission72.py |
| UE game logic and project settings | Gannet67/Source/Gannet, Gannet67/Config |
| Native import | Gannet67/import_beacon72.py, Gannet67/README.md |

Edit source rather than generated HTML. Keep stable reply IDs and replay old histories before adding a new save field. Build both HTML editions after changing the game. The --wren edition includes an additional playable region. The HTML in play/ includes generated releases and an older regression fixture. hull61.mjs regenerates from hull42.js. Keep the takes modules. They contain the encoded dialogue used at runtime.

## Asset boundaries

The source kit carries the street, cast and car exports under Gannet67, with the bridge and Marnie under DevArt71. The V72 tower scene needs compilation and an editor import. Native character meshes are static poses. The Unreal and browser editions have different scopes and save formats. The browser flight, weather systems and animations are still valuable as reference implementations. Keep both editions intact.

This ZIP excludes Git history, node_modules, Unreal caches, user recordings and saved games. Large exported assets are excluded from source control. Keep local backups of edited Blender files and generated Unreal content. The SHA-256 list describes the original source kit before edits. The .inl dialogue graphs are generated from the matching story modules. Maintain stable keyed replies, regenerate and test both graphs if changing historical choices.
