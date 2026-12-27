# The Ebb Line | Developer handoff

Open the directory containing this file and package.json in OpenCode. The latest fully playable story is the browser edition V71, The Window Seat. Gannet67 is the separate Unreal Engine 5.4 C++ street project through The Quiet Tenant (V70). Keep player-facing text, characters, voices and signage in English. Preserve existing story and save compatibility.

## Start on Windows

Extract the source kit to a new folder such as E:\TheEbbLine\Source71. Leave existing releases and saves in place. Launch The_Ebb_Line_Window_Seat_V71.html directly to play offline from the kit. Source builds use Node.js 24 with npm. Install dependencies from the lockfile once in this folder. Use the following commands in PowerShell. Build_Game.cmd can install the dependencies and launch the rebuilt browser version.

```powershell
npm.cmd ci --include=optional
npm.cmd run build
npm.cmd run check
npm.cmd run test:chapter
npm.cmd test
Start-Process .\The_Ebb_Line_Window_Seat_V71.html
```

The Node test runner discovers the V63 through V71 test files without relying on Unix shell globs. The browser test harnesses are separate. See WINDOW_SEAT.md.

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
| UE game logic and project settings | Gannet67/Source/Gannet, Gannet67/Config |
| Native import | Gannet67/import_tenant70.py, Gannet67/README.md |

Edit source rather than generated HTML. Keep stable reply IDs and replay old histories before adding a new save field. Build both HTML editions after changing the game. The --wren edition includes an additional playable region. The HTML in play/ includes generated releases and an older regression fixture. hull61.mjs regenerates from hull42.js. Keep the takes modules. They contain the encoded dialogue used at runtime.

## Asset boundaries

The source ZIP includes exported V70 art under Gannet67 and the new V71 exchange assets under DevArt71. The V71 character, skybridge and recorder are live in the browser. They are separate assets for future native integration. The Unreal scene currently uses its V70 story, geometry, audio and static character poses. It needs an editor build and the import step. See Gannet67/README.md. The launcher scripts in Gannet67/Windows are packaging sources for the earlier Windows release.

This development ZIP excludes Git history, node_modules, Unreal caches, private session recordings, saved games and most older release binaries. It is a source snapshot. The GitHub branch window-seat also preserves the earlier commit history. The Git checkout omits the large exported model folders. Keep local backups of edited Blender files and Unreal content, which are outside normal source tracking here. The SHA-256 list describes the original ZIP before edits.
