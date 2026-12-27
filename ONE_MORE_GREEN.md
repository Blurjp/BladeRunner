# One More Green

At East Steps, a fare asks for a car to wait through one green light. The passenger seat is empty. The driver must stop, pay attention to a signal and decide how to handle a piece of family property. Prior decisions at Pearl Laundry change how this hire begins.

## Browser

Download the raw [One_More_Green.html](play/One_More_Green.html) and open it locally in a WebGL 2 browser. This edition opens in Rain Market. The expanded offline release also carries the Route Four coach. All text is in English. The night hire has text dialogue.

- **N** opens notes and JSON export or import. A completed V68 case continues into the hire. Export before switching presets.
- **B then 8** starts with sample decisions, replacing the current local market case. **F** gets in or out. **G** follows the current lead. A stopped car can accept a call with **E**. Reply with a number or click a line.
- **WASD** drives. **Space** brakes. **G** assists a drive when aligned in a lane. Steer or brake to take over. **R** restores the car at Gannet in the hire. **C** changes view. **U** toggles the higher rendering resolution and shadows.
- Park in the marked bay before approaching a roadside object. Inspect both sides of the street. What the family is willing to lend you depends on earlier actions.

## Native project

Use [Gannet67/README.md](Gannet67/README.md) for Windows setup, controls and the 1440p test. **K then Y** jumps to the hire in Unreal. The archive carries editable Blender files, FBX inputs, GLB previews, textures, manifests, two recordings from Borrowed Sleeves and source. Repo users can regenerate the assets below. There are 24 importable meshes.

| Group | Files | Function |
| --- | ---: | --- |
| Bakery, Pearl and cast | 4 | Two explorable interiors, Inez and June |
| Original Vale cars | 3 | Whole models and shared trim materials |
| RunningGear | 15 | Three bodies and twelve independent wheels with hub origins |
| Boulevard | 1 | 140,184 triangles, ten material slots, two wings and the skyline |
| Signals | 1 | 6,440 triangles with the button, intercom and locker |

The original whole cars serve as material sources. The runtime uses a single five-part assembly for the selected trim. Storefronts on the road wings are exterior scenery. The single street and two shops bound the playable Unreal scene. The browser covers a larger area. The studio renders show separate Cycles lighting.

## Rebuild from source

Run in the repository with Blender 4.3.2, Node, Python, Chromium, Playwright, FFmpeg and Blender access to Pillow, NumPy and DejaVu fonts. Set CHROME_BIN to your Chromium path when needed. Use a new output directory. Make sure existing Blender backup files are kept out of the import folders.

```sh
npm ci
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
OUT="$PWD/Studio69"
node arcade67.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --preview
node arcade67.mjs "$OUT" --inez
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --inez --preview
node arcade67.mjs "$OUT" --june
blender -b --factory-startup --python-exit-code 1 -P arcade67_blender.py -- "$OUT" --june --preview
node lane68_export.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P lane68_blender.py -- "$OUT" --preview
node vale66.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P vale66_blender.py -- "$OUT"
python -B Gannet67/import_lane68_test.py --root "$OUT" --arcade "$OUT" --june "$OUT" --vale "$OUT"
python -B makeLesson68.py "$OUT"
blender -b --factory-startup --python-exit-code 1 -P vale69_blender.py -- "$OUT" "$OUT" --preview
blender -b --factory-startup --python-exit-code 1 -P boulevard69_blender.py -- "$OUT" --preview
node signals69_export.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P signals69_blender.py -- "$OUT" --preview
python -B Gannet67/import_boulevard69_test.py --root "$OUT"
node makeBoulevard69.mjs --check
```

Copy Stage, Inez, June, Crossing, Vehicles, RunningGear, Lesson, Boulevard and Signals from Studio69 into Gannet67. Keep each manifest beside its models. Keep import_vale66.py and frametime66.py in the project or the repository root.

## Browser verification

```sh
node packGreen69.mjs
node packGreen69.mjs --wren
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs *66_test.mjs *67_test.mjs *68_test.mjs *69_test.mjs
python -B green69_test.py
python -B render69_test.py
```

The controller test replays the preset and a different inherited case, including a mid-turn save. It substitutes a scene observer for drawing. The render test opens the actual bundles in Chromium. Pass SHOTS as an output path prefix to capture individual gameplay frames.
