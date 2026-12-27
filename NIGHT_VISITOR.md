# The Night Visitor | V83

Six minutes are allowed for a call at Daniel Cole's apartment. The bedside alarm has three stops. One of them makes something move in the flat next door.

## Visit No. 12

Download [The_Night_Visitor.html](play/The_Night_Visitor.html) with the raw download button and open the saved file in a WebGL 2 browser. The city and case are included. The campaign continues after The Forwarding Address. Step away from the postal recap before following the new lead.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start or replace the apartment sample | B then V | X then V |
| Resume a sample | B then Z | X then E |
| Return to main case | B then M | X then Tab |
| Walk or strafe | WASD | WASD |
| Guide to lead | G | G |
| Inspect nearby | E | E |
| Try the other room before acting | G or last numbered choice | G or last numbered choice |
| Wind the alarm | Left or Right | Left or Right |
| Listen to a preview | R, M for sound | Space with imported effects |
| Release the spring | E | E |
| Answer or release at a specific time | Number | Number |
| Leave an inspection | Escape | Tab |
| Hide controls | H | H |
| Read notes outside inspection | N | N |

When arriving from Night Mail, step away from the postal desk, then use G. Take the north lift down and head east. On the promenade look for No. 12 before the crane. The door slides aside on approach. The room on the left contains the bedside alarm. Turn right for the kitchen. The reading chair is at the back. The apartment can also be walked through before this case is active.

You can start in either side room. Moving a hand or testing the sound leaves no record. Physical actions persist and each room remembers which object you touched first. When an inspection is complete, G visits another trace. Return to the water on foot through the front door.

### Save management

Keep a copy of the campaign and sample before switching versions. Export your browser record through N before changing browser or local file. The keys are ebb.market.83 and ebb.market.83.sample. Import a V82 export to resume an existing investigation. The V, A, D and F chapter shortcuts share a sample slot. Earlier shortcuts may replace your campaign.

Unreal writes Gannet67/Saved/Visitor83.case and Gannet67/Saved/Visitor83.sample. Prior slot pairs are read separately, including their backups. Test F5 on a landing or a floor, outside a moving lift. Keep native and browser files separate.

## Windows and Unreal

Use [OpenCode_Night_Visitor.txt](OpenCode_Night_Visitor.txt) and Gannet67/Gannet.uproject. Keep a development branch, backups, exports, builds and captures on E:. Check the installed engine version and substitute its actual path in the example below. The project targets UE 5.4.

The branch includes editable game source and the standalone preview. Recover missing heavy export folders from The_Ebb_Line_Source_V75.zip or your existing installation. Preserve newer source and edited Content. Read [The Forwarding Address](FORWARDING_ADDRESS.md), [The Sounding Line](SOUNDING_LINE.md) and [Salt Steps](SALT_STEPS.md) for the earlier art and sound pipeline. In V83 the apartment uses engine meshes. The dialogue is written. The mechanical sounds are original generated effects.

Run the following from VS 2022 x64 Developer PowerShell at the repository root with Node 24, Python 3 and a Windows SDK. Check each result and fix failures before using the affected output. Keep assertions enabled for the standalone C++ tests.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:visitor
npm.cmd run check:preview
npm.cmd run check:native-story
npm.cmd run test:city
npm.cmd run build
npm.cmd run check
npm.cmd test
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Quay81_test.cpp /Fe:quay81.exe
.\quay81.exe
cl.exe /std:c++17 /EHsc /utf-8 Forward82_test.cpp /Fe:forward82.exe
.\forward82.exe
cl.exe /std:c++17 /EHsc /utf-8 Home83_test.cpp /Fe:home83.exe
.\home83.exe
cl.exe /std:c++17 /EHsc /utf-8 Visitor83_test.cpp /Fe:visitor83.exe
.\visitor83.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

### Optional sound bank

The six two-second effects use 48 kHz mono 16-bit PCM. The clock captions and physical traces can be used without audio. Preserve existing files on a mismatch.

```powershell
if (-not (Test-Path .\Gannet67\Visitor83Audio)) {
    node renderSprings83.mjs Gannet67
}
node renderSprings83.mjs Gannet67 --check
py -3 -B Gannet67/import_visitor83_test.py Gannet67
```

Run Gannet67/import_visitor83.py with Unreal Editor Python after staging the V81 sound bank and older artwork. The default chains import_sounding81.py. For a world already imported, call the new module's main(earlier=False) in the editor for these six effects only. Check /Game/Ebb/Visitor83/Sound during cook and packaged playback.

### Editing and verification

- Edit visitor83.mjs then run `node makeVisitor83.mjs`. The generated table covers 24 inherited states. A room-local action is converted to a stable reply index across both rows. Keep the option order unchanged when extending an existing save.
- Native implementation lives in Visitor83.h, Home83.h, Foley83.h, GannetGame.cpp, Service67.h, Guide68.h and Wake74.h. Home83_test.cpp covers routing and collision. Visitor83_test.cpp covers replay, migration, rooms and save separation.
- Browser code lives in market83.mjs, passage83.mjs, lens83.mjs, wharf83.mjs, home83.mjs, springs83.mjs and visitor83.html. Run `node makeVisitorPreview83.mjs` to rebuild the portable page with archived dependencies. Build the full editable bundle with npm when inherited modules change.
- The CPU harness drives the real controller and Three geometry with simulated DOM, storage, sound availability and GPU submissions. For acceptance, walk both directions between Night Mail and the new door, stop and re-enter the lift, try both room orders, leave the dial uncommitted, save in each room and check the four results after a reload. Check reflections, interior exposure, rain exclusion, sound timing, clipping and frame times in a real WebGL browser and Unreal Play In Editor.
