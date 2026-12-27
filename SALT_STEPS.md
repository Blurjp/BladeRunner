# The Tooth That Slips | V79

Lena keeps a laundry open under a closed bus entrance. On the public side, a brass change machine still has three openings. Across the aisle a blue thread moves whenever someone upstairs opens a door.

## Play in the browser

Download [The_Tooth_That_Slips.html](play/The_Tooth_That_Slips.html) as a file from GitHub and open it with WebGL 2 enabled. The file works offline.

- Use N to export your current case before using the sample. B then Y places a sample in the V79 browser slot. To follow your own history, continue after The Fare in the Lid.
- Follow G or approach the laundry on foot on the south bank, east of Low Tide. Step through the sliding doors. E inspects the machine or chute. Escape steps away.
- Left and Right turn the crank. E selects the displayed opening. You can also select a numbered reply or tap an option. Hold the image by clicking the contact print, then click again to resume. Changing the aperture alone never records a reply.
- Leave, return and inspect both ends. H hides the interface. Export before transferring files or changing browsers. V79 uses ebb.market.79 and validates earlier market records on load. Browser and Unreal save formats are separate.

## Build on the Windows desktop

Start with [the handoff](OpenCode_Salt_Steps.txt). Use the salt-steps branch or a newer compatible checkout on E:. The native project is Gannet67/Gannet.uproject. Preserve existing edits, local art, Content and saves. Stage a separate checkout when necessary. Use [the V77 setup](RETURN_HALF.md) and [the V78 setup](FARE_IN_THE_LID.md) for asset history. Large export folders come from The_Ebb_Line_Source_V75.zip or the existing art installation. Restore missing asset directories only. Keep their relative paths under Gannet67 and DevArt71. Check the import_works75.py chain for the required set.

Use a VS 2022 Developer PowerShell with the x64 C++ toolchain and Windows SDK. Substitute actual installed paths for the examples. Inspect the exit status of each command and fix a failure before continuing the affected sequence.

```powershell
npm.cmd ci --include=optional
npm.cmd run test:salt
npm.cmd run check:preview
npm.cmd run test:city
npm.cmd run check:native-story
npm.cmd run build
npm.cmd run check
npm.cmd test
py -3 -B prepare_salt79.py --sources
Push-Location .\Gannet67
cl.exe /std:c++17 /EHsc /utf-8 Undertow79_test.cpp /Fe:undertow79.exe
.\undertow79.exe
Pop-Location
.\Gannet67\BuildEditor.bat "E:\Epic Games\UE_5.4"
```

The regular browser build bundles current editable source with esbuild. The checked-in preview uses the archived V75 runtime plus the edited scene, story and controller modules. Regenerate that preview with `node makeSaltPreview79.mjs` and check it again. Rebuild the full bundles when changing any inherited dependencies. Keep earlier IDs and reply ordering stable. After editing undertow79.mjs, run `node makeUndertow79.mjs` and rerun the parity test.

### Native art

Blender 4.3 requires NumPy and Pillow in its Python environment. The Node canvas backend is for native artwork. Use a disposable checkout for this installation. Run the --install line for each missing set only. Run the --check lines for existing sets. If a destination contains art, omit --install to stage separately under Gannet67/Prep77, Prep78 or Prep79. Add --preview to request Blender stills.

```powershell
npm.cmd install --no-save --package-lock=false @napi-rs/canvas@0.1.80
$Blender = "E:\Blender\blender.exe"
py -3 -B prepare_cinema77.py --blender $Blender --install
py -3 -B prepare_cinema77.py --check Gannet67
py -3 -B prepare_gabriel78.py --blender $Blender --install
py -3 -B prepare_gabriel78.py --check Gannet67
py -3 -B prepare_salt79.py --blender $Blender --install
py -3 -B prepare_salt79.py --check Gannet67
```

Run Tools → Execute Python Script → Gannet67/import_salt79.py in Unreal Editor. This chains the earlier importers. Inspect the logs for the full chain, expected to total 44 meshes and 22 prior audio assets. V79 adds one alternate street mesh, three street maps and a 72-cell glass atlas. Verify /Game/Ebb/Salt79/SM_Bell_Road and /Game/Ebb/Salt79/Textures/T_Glass_79 in the editor. The street shares the Gannet pivot. The hall is baked into the replacement street at (-6900,-2500,0) cm. Sight holes, grille, hand, light, pull and doors move at runtime. Confirm the previous street is hidden. The gallery requires the V77 cinema, the Works gate and the new road. The street service fallback keeps the story reachable without this interior. Check the log for “Gallery and laundry chute ready” or “Street service open”.

## Play in Unreal

Start Play In Editor from the configured entry map. Keep copies of Saved/Undertow79.case and Saved/Undertow79.sample and prior Chime78 records. The Unreal sample has its own save. X then C replaces that sample at Salt Steps, X then Y starts at Low Tide, X then E resumes a sample and X then Tab returns to the campaign. N cancels the sample menu. Enter on foot, G guides, E inspects. Use arrows then E to set the aperture or the number row for replies. H hides and restores the display. Tab leaves an interaction, F5 saves away from moving lifts. Use E to call a lift and 0–3 inside.

Check all three aperture previews before the first selection. Leave mid-turn, resume the case, verify the selected opening persisted only after confirmation. Try both experiments. Look at the other end of the room after making a decision. Visit the cinema, take a lift and come back. Check both save slots independently. With the optional atlas loaded, the lower-left print runs during the investigation. The inset closes after the decision and the physical fixtures remember it.

## Verification limits

The scripted browser test builds real Three geometry with simulated canvas, DOM, storage and GPU calls. It checks projected targets and ray intersections, routes and save behavior. The parity test reads the generated C++ pages as data. Run the native executable and PIE separately. The moving glove and dialogue establish Lena's presence. Full character animation and spoken lines for this scene remain to be built. Evaluate lighting, motion, audio and frame times on actual hardware.
