# The Blue Hour | V98

Rill Street is a short walk east of the sail loft. The baths and a night printer share a service lift. Two people are waiting for you, and the boatyard is about to close its books.

After resolving the quay case, revisit the proof table. The exhibit and what Eli remembers depend on how you read the tracing, handled the recorder and entrusted the evidence. Your save preserves all three decisions.

Extract the entire checkout. Open [Open_Rill_Baths.html](Open_Rill_Baths.html) to enter the dedicated rehearsal at the printing counter. [The Blue Hour](play/The_Blue_Hour.html) starts the campaign without the rehearsal suffix. Resume a V97 export to continue after The Wake-Up Call. Both entrances, both floors and the notice case are open for exploration regardless of case progress. Use G to switch between the first two leads before committing. Listen to Rosa and follow up in person if you offer to help.

| Action | Browser | Unreal |
| --- | --- | --- |
| Start a shared sample | B, then [ | X, then I |
| Resume a shared sample | B, then Z | X, then E |
| Return to the campaign | B, then M | X, then Tab |
| Walk, look | WASD and drag | WASD and mouse |
| Guide, change open lead or cancel walking guide | G | G |
| Talk, operate the gate, ring for the lift | E | E |
| Select a floor inside the car | 0 or 1 | 0 or 1 |
| Choose a reply | Number row | Number row |
| Compare images at the proof table | P and left or right | P and left or right after import |
| Return to the table | P or Esc | P or Tab |
| Adjust a dial and confirm | Left or right, then E | Left or right, then E |
| Notes and weather | N and Z | N and Z |

## In the Margin

The quay edition includes an optional eight-action investigation after the filing. At Agnes’s table, press G to follow the appointment back to the quay. Accept the first offer there. Use G between actions or use L to choose your own order upstairs. At the press, P compares the photographs after import. Esc returns to the evidence in a browser, Tab in Unreal. Choose a reading, decide whether to keep the recorder running and choose who takes custody. Return to the first witness to give your own account. Read it to the other witness and decide who can see it. Visit both witnesses and the press again. Look beside the witness at the quay counter. The object there depends on the audience you chose. The tracing at the press follows its own chain of custody.

## A Seat Kept Warm

After giving your account, press G to meet Kit at the helm of the Kite. The first inspection depends on whether it is raining. Talking to Kit is always possible. The game records the evidence you actually obtained, so a change of weather after you save cannot change its source.

Use G again to travel to the floating exchange or walk onto the boat through the middle gate and use F to sail. Visit Elsie and the patch panel. When the line closes, return to Kit and Elsie separately. At the helm, press P to inspect the slip above the throttle. Press P again to return to Kit. Esc also returns in the browser, and Tab returns in Unreal. Reading the slip does not commit another choice. The original quay counters and the press still reflect the earlier case.

## Eleven Sundays

After the payroll entry, the guide points to Agnes in the type loft. You can still visit Kit and Elsie before leaving the harbour. Look for the old register upstairs, then return to Rosa on the ground floor. The last filing takes place outside on Rill Street. Visit both women after filing. At the street case press P to read the yard office notice. Use the left and right arrow keys to compare it with Nell’s reply. P returns to the case. You can also use Esc in the browser or Tab in Unreal. The centre panel retains the earlier decision. Neither the press nor the slip aboard the Kite changes ownership when you file.

## The First Hour

After the street filing, visit Rosa on the ground floor. Follow Nell to the lane gate using the service lift, then return to the counter. You can still visit Agnes, inspect both notices and go back to the Kite between conversations. After the last choice, visit the gate and the bath entrance separately to hear both responses. Nell appears beside Rosa and at the lane gate according to the conversation stage. The browser and Unreal source use the same hall route and lift stops for Nell and Eli. She waits inside the car when he pauses. The car holds its doors while she boards or steps clear. You can interrupt the guide, turn back or reopen a save during the ride. Pre-escort saves place her at the destination. Her posture reflects who read the statement and whether Eli stayed.

## Eleven Minutes

After Nell returns upstairs, inspect the pool clock at the lane gate. Follow the ticket to a witness, the shift clock on the west quay and a second witness. Go back to the first person after deciding what to sign. The earlier ferry account and its audience change how people respond. You can leave the investigation at any stage and return later.

Regenerate the native dialogue with `node makeMargin98.mjs`. Check with `node makeMargin98.mjs --check` and `node --test margin98_test.mjs`.

### Inspect the ticket

Use P at the shift clock after interviewing the first witness. Left and right compare the arrival and departure sheets without making a mark. P returns to the choice. The browser also accepts Esc and the native version accepts Tab. Use 1 or 2 in the main clock panel to punch once. Return after saving to compare the surviving mark with the flattened impression. The inspection view itself is temporary.

## The Other Handle

Revisit the first witness after filing or sealing the correction. Choose whether to ask for a name or keep one memory to yourself. Stay for the answer, take the parcel to the second witness, then return to the upstairs lane gate. Check back with both witnesses after the morning shift. Each remembers the decision differently.

## The Quiet Key

After The Other Handle, look under the saucer by the upstairs lane gate. Visit Grace at First Light and Leon at Ward Pianos, then cross to Meridian Court. The west stairs reach June’s sewing room on floor 1. The east lift goes to Omar on floor 2. Return to Grace and check back with all three neighbours. Use G to follow the current lead or L to explore the waterfront in the browser version. You can step away from the conversation before deciding.

## Waterfront directory

In the offline browser game, press L from First Light eastward. Use left and right to browse four districts and 1–8 to walk to a stop. G beside a room in the directory means ground floor. Use 9 for the next district, 0 for the full route menu, or L to return. The guide follows the street, uses the Kite and calls lifts. Use G or movement keys to cancel. On foot, press E to summon an empty lift. Inside Meridian Court use 0, 1 or 2. Rill Baths has floors 0 and 1.

A saved waterfront route now remembers its destination. Previous saves remain stationary until a destination is selected. The native campaign stores a three-character suffix only while guiding. The browser saves an optional guide98 field. Keep a copy before opening new saves on older builds.

## A Name Aboard

V99 continues in the same edition after The Blue Hour is filed. June and Omar show all the evidence together, then Agnes calls the roll again on the bath steps. It opens from the appointment at the end of V98 when the errands in the margin are either untouched or complete. Starting it early closes the untouched errands. Ten choices lead to four endings, and at least two are open on every route. The scene uses the existing lane gate, Spindle Sound and pilot house. Nobody new is modelled.

Edit name99.mjs, then run node makeName99.mjs and node makeBluePreview98.mjs. Choices are saved by position in the native game, so add new ones at the end of each list. Run node --test name99_test.mjs and, from Gannet67, Name99_test.cpp using its header instructions. The native page still needs a check in the editor for text length at 720p.

Present is the last chapter. It opens from June once A Name Aboard is filed, crosses on the Kite and ends at the lane gate. All four answers about the name are always open. Edit present100.mjs, then run node makePresent100.mjs and rebuild the preview. Run node --test present100_test.mjs. Name99_test.cpp covers both chapters.

The browser saves optional nameLog and finalLog lists of up to ten choices each. The native case adds one field for each after the margin. Saves without them open normally. Older builds reject a native case that has the new fields, so keep a copy.

## Save compatibility

Existing V98 browser saves open with this case untouched. Existing six-action saves resume at the first witness. Eight-action saves resume at Kit. Eleven-action saves continue at the loft. Fourteen-action saves continue at the bath entrance. Seventeen-action saves resume at the lane clock. Twenty-one-action saves resume with the first witness. Twenty-four-action saves resume at the saucer. New saves keep up to twenty-nine actions in marginLog. Keep a separate export when returning to an older edition. Earlier versions reject paths longer than their own limit. Unreal appends a validated action path to the Blue98 case or sample. Existing saves without these actions still open. Keep a backup for earlier executables. On the quay or in the baths, use E to inspect, 1 or 2 to choose and Tab to step away. N shows the lead in the bath journal. G continues the investigation. The browser and native save formats remain separate.

Regenerate the native response table with node makeMargin98.mjs after editing margin98 in blue98.mjs. Existing action codes must remain stable. Blue98_test.cpp exercises both invitations and round-trips each action prefix. Confirm keyboard focus, wrapping and imported art in the editor and the packaged game.

Run node --test margin98_test.mjs to check both invitations, both search orders, each reading and all recording and custody choices. The city test also covers travel, mid-search reload, proof viewing and the return to the quay.

## After the filing

On the after-hours-rill branch, return to the quay after your appointment is set. Both people respond to the destination you chose. Revisit the light table, gate, bath entrance and press for the other halves of their accounts. These details are reconstructed from the existing V98 log. They do not change the order of earlier choices or require a new save.

## What the checkout contains

- [Open_Artwork.cmd](Open_Artwork.cmd) opens a local browser for 306 archived JPEGs in the art and art25 packs. Python 3.8+ is required. Run `py -3 -I -B browse_artwork.py --no-open` for a verification pass with no browser launch. The gallery uses local cache files. Keep local edits in your own asset tree.
- From the root, `py -3 unpack25.py --verify` restores missing files from all compact packs. Existing edits can cause the verification to stop. Preserve those edits and retry in a clean checkout. The numbers in the gallery cover the two art packs only.
- Two V25 harbor JPEGs are embedded in the new browser build and mapped onto frames on the press wall. You can examine them at the proof table. The photographs are evidence in this case. The surrounding 3D buildings, furniture and people have their own geometry. The chapter uses subtitles.
- The source archive excludes the full-resolution Higgsfield collections, the high-poly Eli master and the standalone Nightjar V35 Blender files. Keep personal source archives outside version control. For older UE imports, recover missing media from the original V75 export or the Restore folder of the separate asset recovery bundle. Copy only missing assets into the matching folders. Keep your latest Source, Content, Config and Saved folders. A GLB can require rigging or retargeting before it can animate in Unreal.

## Persistence

The new browser keys are ebb.market.98, ebb.market.98.sample and ebb.market.98.rill. Starting a new sample replaces the active sample. Keep old exports, especially if the local HTML path changes. The native slots are Blue98.case and Blue98.sample. Native and browser files are separate. Rill Street adds route stops 84 through 91. Longer records store the lift level, source floor, destination and timer. Old records remain readable. The script reconstructs choices from earlier chapters, including the source of the recording and the appointment made on the quay.

## Build and verify

From the repository root, use Node 24 with npm, Python 3 and Visual Studio 2022 x64 Developer PowerShell. The commands below assume the example engine installation on E. Adjust UE to the actual UE 5.4 location. Close the editor before running the import task.

```powershell
$UE = 'E:\Epic Games\UE_5.4'
npm.cmd ci --include=optional
if ($LASTEXITCODE) { throw 'Dependency installation failed' }
foreach ($task in 'test:blue98','test:city','check:native-story','check:preview','build','check') {
    npm.cmd run $task
    if ($LASTEXITCODE) { throw "Failed $task" }
}
py -3 -B .\Gannet67\import_rill98_test.py
if ($LASTEXITCODE) { throw 'Importer tests failed' }
Push-Location .\Gannet67
try {
    foreach ($test in 'Route87','Call97','Blue98') {
        cl.exe /std:c++17 /EHsc /utf-8 /bigobj "${test}_test.cpp" "/Fe:${test}.exe"
        if ($LASTEXITCODE) { throw "Compile failed for $test" }
        & ".\${test}.exe"
        if ($LASTEXITCODE) { throw "Test failed for $test" }
    }
} finally { Pop-Location }
.\Gannet67\BuildEditor.bat "$UE"
```

After the editor builds, close it and import the two prints if desired. The script verifies both JPEGs against known hashes and can work directly from packs/art25.000 through .002. The UI stays playable without the import.

```powershell
& "$UE\Engine\Binaries\Win64\UnrealEditor-Cmd.exe" "$PWD\Gannet67\Gannet.uproject" -run=pythonscript "-script=$PWD\Gannet67\import_rill98.py" -unattended -nop4 -nosplash
if ($LASTEXITCODE) { throw 'Rill print import failed' }
```

Check the textures in /Game/Ebb/Rill98/Textures in Play In Editor and in a fresh packaged build. The cook configuration includes their parent directory. Confirm the lift can be called from the other floor. Save halfway up, resume, walk out and return by the opposite entrance. Check both opening orders, the favor, a rejected gate setting, weather changes, the notice and the next visit to the quay. Record frame time and screenshots on the actual GPU.

## Source guide

- Edit blue98.mjs and regenerate Blue98.inl using `node makeBlue98.mjs`. Preserve IDs and order. The JS test checks the native table directly. Blue98_test.cpp covers native decisions and save migration.
- Browser logic is in rill98.mjs, route98.mjs, lens98.mjs, print98.mjs and waterline98.mjs. Rebuild the offline entry with `node makeBluePreview98.mjs`. The standard build uses the installed modules. Both packers read verified photographs via readPlates98.mjs.
- Native gameplay uses GannetGame.cpp, Blue98.h, Print98.h, Route87.h, Towels74.h and Wake74.h. Standalone tests cover story, movement and persistence. Editor rendering, input timing, cooking and Windows packaging need Unreal on the target computer.

For native builds, run `Blue98_test.cpp` from `Gannet67` using its header instructions. `SharedRide98` covers all three journeys, two starting lift positions, three tick intervals, interrupted travel and a save with a mismatched story stage. Active native journeys add eight characters to the route record. Keep a backup before opening new saves in earlier builds. The native changes still need compilation and in-editor checks.

Run `node --test escort98_test.mjs` to check walking distances, lift clearance, mid-journey reloads, summoning from the other landing and an immediate return trip.
