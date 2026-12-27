# The Window Seat

A ferry sells two seats. A woman steps off alone. Marnie Cole, captain of the Finch, has brought the arrival slip to Beacon Radio. Her father is still answering the hall phone. They have until the weather bulletin to decide whose words to put on the public record.

## Play

The V71 kit includes The_Ebb_Line_Window_Seat_V71.html with the Wren crossing. The smaller play/Window_Seat.html runs the market and Route Four. Both work locally in a WebGL 2 browser with audio and text.

- Press N to back up your case and import a market save from V64 through V70. File-based storage may differ by browser or folder. Keep your JSON export.
- Press B then 0 for a sample history at North Post. This replaces the current V71 save. For The Quiet Tenant use B then 9. After the final conversation, the same case continues into The Window Seat.
- Press G to follow the current lead and E to investigate. L opens the directory or lift panel. Enter the towers from the street and cross between them on level two. Walk manually with WASD, drag to look, and use Shift to run.
- On the bridge select Hall, Both or Launch. Play starts the recording even if the general sound is off. Move the slider to scrub. The +5.6 s control cues the second exchange. Exact transcripts and the mark controls work without listening. Marking a channel adds its lines to the notebook.
- M enables automatic playback for recorded lines. H toggles the HUD, U switches rendering quality, Z changes weather and Escape closes a scene.

## Test and maintain

See AGENTS.md for the source map and main build commands. The browser tests require Python, Playwright and a Chromium executable. Point CHROME_BIN at an installed executable. For example, from the source root on Windows use an isolated Python environment.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install playwright
$env:CHROME_BIN = "C:\Program Files\Google\Chrome\Application\chrome.exe"
.\.venv\Scripts\python.exe -X utf8 -B window71_test.py
.\.venv\Scripts\python.exe -X utf8 -B render71_test.py
```

window71_test.py runs actual input, collision, audio playback, decisions and file transfer with a render observer. render71_test.py opens the bundled HTML in WebGL. Set SHOTS to an output prefix for screenshots, SHORT to 1 for the compact build and ULTRA to 1 for the higher-quality view. Tests do not access the player's normal browser profile. Windows and RTX performance need local measurement.

## Art handoff

DevArt71/Marnie contains the Blender source, GLB with shape targets, a static FBX, four textures and two Cycles stills. The Performance controls in the Blender model adjust Vowel, Blink, Grief and Offer. It has no skeletal walking rig. DevArt71/Bridge contains the complete 24.6 m skybridge and a separate recorder. The bridge already includes the recorder. Keep only one in an assembled scene. The editable model and GLB retain control pivots. The FBX is static. The manifests give measured bounds and material assignments. Review translucent glass and emission manually in Unreal. DevArt71/Audio holds the eight edited clips. The runtime loads the bundled copies from takes71.mjs.

To regenerate these assets from the procedural scene, use Blender 4.3.2 and the optional canvas package. Run from the project root with Blender on PATH. Use a fresh staging folder.

```powershell
npm.cmd install --no-save --package-lock=false @napi-rs/canvas@0.1.100
node mariner71_export.mjs Studio71
blender -b --factory-startup --python-exit-code 1 -P mariner71_blender.py -- Studio71 --preview
node bridge71_export.mjs Studio71
blender -b --factory-startup --python-exit-code 1 -P bridge71_blender.py -- Studio71 --preview
```

The original voice masters are private. makeSeats71.py documents the edits from the original takes. It is unnecessary for building the game.
