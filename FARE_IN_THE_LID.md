# The Fare in the Lid | V78

June Mercer has six lemon ices and a problem with the last bus. A brass bell sits on the edge of the breakfast hatch in the Exchange. The person who answers works across the water. The service line carries sound both ways.

## Play the city

Download [The_Fare_in_the_Lid.html](play/The_Fare_in_the_Lid.html) with GitHub's download button and open the local copy in a WebGL 2 browser. The page is self-contained.

1. N opens the journal. Export the current case before using a chapter shortcut. B then K puts a sample history in the V78 slot and starts this visit. B then J starts Gabriel's visit. Complete his case to use your own ticket history.
2. Follow the lead with G, or find the breakfast hatch on floor N2 of the Exchange. E inspects the tin. Walk away with Escape. The lift, bridge and cinema remain available.
3. At the rehearsal prompt, use Z for a single tap and V for the longer signal. M enables or mutes sound. Watch the lamps and hammer. You can replay both patterns without committing to a reply. Use the numbered choices when ready. No timing test is required.
4. H hides the interface. Come back and inspect both tins after deciding. Earlier visits remain available through the options below the new record. At the cinema you can read both the previous booking and the screening record.
5. Transfer browser progress through the journal using the exported JSON. The new slot is ebb.market.78. Older compatible market saves, including V77, are revalidated. A sample replaces the V78 browser slot. Local files can have separate storage, so export before moving them. Keep native saves separate.

## Windows on E:

Use an unused working directory on branch fare-in-the-lid. The primary Unreal Engine 5.4 C++ project is Gannet67/Gannet.uproject. The repository includes editable code, scene builders, chapter tests, the preview and generated narrative data. It excludes large native exports. Follow the [previous setup](RETURN_HALF.md) for the V75 source kit and V77 cinema preparation. Preserve existing Content, saves, modifications and art. Use an isolated test checkout to avoid changing your main installation.

Run the following from the repository root. Use Node 24, Python 3 and an x64 Visual Studio 2022 development shell for the standalone C++ checks.

```powershell
npm.cmd ci --include=optional
py -3 -B prepare_gabriel78.py --sources
npm.cmd run check:preview
npm.cmd run check:native-story
npm.cmd run test:fare
npm.cmd run test:city
npm.cmd run test:cinema
npm.cmd run build
npm.cmd run check
npm.cmd test
```

The standard esbuild outputs are play/Fare_in_the_Lid.html and The_Ebb_Line_Fare_in_the_Lid_V78.html. The downloadable preview uses the archived licensed engine and V75 dependency block with the subsequent city and case modules. Run node makeFarePreview78.mjs to refresh that file after editing the linked modules. Use the full esbuild output to validate changes to earlier engine dependencies.

## Blender and Unreal

Use Blender 4.3. Replace the example executable and engine paths with the local installs. The cinema pipeline also needs Pillow and NumPy in Blender's Python. A fresh portrait build uses the Blender standard library and the project Node packages. Skip a generation step if the corresponding export directories already exist and pass the verification step. Never replace art with another build to get past a conflict.

```powershell
npm.cmd install --no-save --package-lock=false @napi-rs/canvas
py -3 -B prepare_cinema77.py --blender "E:\Blender\blender.exe" --install
py -3 -B prepare_cinema77.py --check Gannet67
py -3 -B prepare_gabriel78.py --blender "E:\Blender\blender.exe" --install
py -3 -B prepare_gabriel78.py --check Gannet67
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Echo77_test.cpp /Fe:echo77.exe
.\echo77.exe
cl.exe /std:c++17 /EHsc /utf-8 Chime78_test.cpp /Fe:chime78.exe
.\chime78.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

Stop a failed command chain and fix the first error before continuing that chain. Keep assertions enabled for the native checks. The scripts stage in fresh directories under Gannet67/Prep77 and Gannet67/Prep78. Omit --install to keep the entire export in staging. Add --preview for Blender stills. The assembled portrait is GabrielBody/Gabriel_Assembly.blend. The three FBXs share a seat origin. The editable Blender and GLB outputs retain shape controls.

In Unreal Editor use Tools → Execute Python Script on Gannet67/import_gabriel78.py. This runs the V77 and earlier importers. With the full kit, check for 43 meshes and 22 sound assets across the import chain, including the five new bell effects. Verify the three Gabriel meshes under /Game/Ebb/Gabriel78, the Sound folder there and the Low Tide assets under /Game/Ebb/Cinema77. Compare actual paths with the logs. Existing exports can also run with the street performance via import_works75.py, or the V77 cinema via import_cinema77.py. The ticket scene remains usable when the seated portrait is unavailable.

## In-editor checks

Entry populates during Play. X then Y replaces the separate sample, X then E resumes it and X then Tab returns to the campaign from the sample. Finish the cinema and piano visits. Follow G to the Exchange and use E to interact. Try Z and V on the rehearsal prompt, then choose a reply with the number row. N cycles the records at each shared station. H switches to a clear view. Press H again before continuing. Use Tab to leave a conversation, E to call a lift and 0–3 inside it. F5 saves off a moving lift.

Test migration with copies of LowTide77.case and LowTide77.sample. Check the campaign and sample independently under Saved/Chime78.case and Saved/Chime78.sample. Resume at the practice prompt, travel back to the booth, and open both records again. Verify the previous edits, lift routes, bridge, vehicles, collision and cinema fallback.

## Validation boundary

The browser tests simulate the DOM, canvas, audio timing and GPU submissions. They construct real Three geometry, check sightlines and replay interactions. The native parity test compares all reachable choices with the generated C++ table. It does not execute Unreal. The native portrait uses rigid head and arm motion. No facial rig, recorded dialogue for this chapter, or full-body models of June and Dot ship in this revision. Their conversations use the service line and prop close-ups. Check the FBX export, Unreal import, mix, input, camera framing and frame timings locally before marking them verified.
