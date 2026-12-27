# The Quiet Tenant

A porter delivers twelve left shoes to the workshop at East Steps. At six he has to convince a building inspector that a room was in use overnight. Grace and Anna Palmer each know part of the story. What the driver did at the crossing affects both the conversation and what the family can do next.

## In Rain Market

- Download the raw browser build and open it locally in a WebGL 2 browser. **N** opens the journal and JSON transfer. Import a finished V69 save to keep the fare, the photograph and the final decision at Gannet.
- **B then 9** replaces local play with a preset at East Steps. Export your current progress first. Turn on sound with **M**. In the voiced edition, the play buttons repeat an individual performance.
- Walk directly through the door. Use **G** to follow the current lead. **E** inspects an object or advances a single reply. **H** hides and restores the overlay during a close-up. **Escape** steps away. Choose a reply by number or click.
- The boot and the shoe can be inspected in either order. The scene remembers the direction of the boot, the condition of the seam, and where the key was left. A notice on the window changes when the case is filed.

## Native project

See [Gannet67/README.md](Gannet67/README.md) for Windows setup and the repeatable 1440p camera run. **L then Y** jumps to the shoe shop. Use a new project folder, as V69's closed facade occupies the same old asset path. The new importer checks the source flag and rejects an existing road without the V70 doorway tag. It preserves older assets.

The desktop slice includes 27 importable meshes, including the original three material donors for the running cars. Three interiors share a continuous street. The C++ interaction and save tests run outside Unreal. Native faces and props are static. The browser displays animated eyes, gestures and mouth motion with audio amplitude sampled at 40 Hz. The rig does not detect speech phonemes.

## Build the asset set

Use the locked Node packages, Python, Playwright, Chromium, FFmpeg and Blender 4.3.2 with Pillow, NumPy and DejaVu fonts. Set CHROME_BIN to point to Chromium if needed. Use a fresh output folder. The eight workshop recordings are extracted from the voiced version of takes70.mjs.

```sh
npm ci
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
OUT="$PWD/Studio70"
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
blender -b --factory-startup --python-exit-code 1 -P boulevard69_blender.py -- "$OUT" --steps --preview
node signals69_export.mjs "$OUT"
blender -b --factory-startup --python-exit-code 1 -P signals69_blender.py -- "$OUT" --preview
python -B Gannet67/import_boulevard69_test.py --root "$OUT"
node steps70_export.mjs "$OUT"
for role in Repair Grace Anna
do
  blender -b --factory-startup --python-exit-code 1 -P steps70_blender.py -- "$OUT" "$role" --preview
done
blender -b --factory-startup --python-exit-code 1 -P steps70_blender.py -- "$OUT" --together
python -B Gannet67/import_steps70_test.py "$OUT"
python -B makeVoices70.py "$OUT"
node makeSteps70.mjs --check
```

Copy Stage, Inez, June, Crossing, Lesson, Vehicles, RunningGear, Boulevard, Signals, Grace, Anna, Repair and Dialogue from Studio70 into Gannet67. Keep import_vale66.py and frametime66.py in the project or the repository root. Run import_tenant70.py from the editor. Raw WAV masters and continuation files are private.

## Browser verification

```sh
node packTenant70.mjs
node packTenant70.mjs --wren
node --test --test-concurrency=1 *63_test.mjs *64_test.mjs *65_test.mjs *66_test.mjs *67_test.mjs *68_test.mjs *69_test.mjs *70_test.mjs
python -B tenant70_test.py
python -B render70_test.py
```

The controller harness uses actual navigation, collision, audio, case logic and DOM with a scene observer. The render harness opens the full HTML bundles and uses WebGL. SHOTS is an optional path prefix for game frames.
