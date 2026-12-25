# Evidence gallery · The Borrowed Hour

The twelve primary clues are independent, fully local Three.js models. A six-second inspection clip on each exported GLB opens the model, pauses at its exposed position and returns to the initial pose. The GLBs include their materials, original procedural textures, number drums and labels. They require no external images. The default exported pose shows the open prop.

Use `relics24(index)` to create one object. Add its `root` to the scene at the height of the supporting surface, then call `step(seconds, opening)` each frame with opening between zero and one. The positive Z axis faces the viewer. Y points up. Maximum dimensions include the sweep of the moving parts, scaled to fit a 0.46 m display envelope. The separate `stand24(index)` has a 0.62 m square footprint with a tabletop at 0.88 m. Both instances provide `dispose()` and own all their geometry, materials and textures.

| GLB | Model | Inspection motion |
| --- | --- | --- |
| 00 | Tide clock | The crown winds as the tide arm advances across the red sector. |
| 01 | Mess tin | The lid opens before the inner tray lifts. |
| 02 | Ticket punch | A spring compresses, two pins pierce the fare and the paper slides out. |
| 03 | Fare meter | The register turns as the hired flag lowers. |
| 04 | Medicine cooler | The seal swings aside and a rack of five vials rises. |
| 05 | Pulse cuff | The knob scrubs the ECG readout. |
| 06 | Freight reader | The trigger pulls back and the optical slit scans the lens. |
| 07 | Transit recorder | A vented hatch reveals a double row of pins. |
| 08 | Singing bird | The lid lifts and a clockwork bird rises and flaps its wings. The model is silent. |
| 09 | Instant camera | The shutter depresses and a photograph ejects. |
| 10 | Star sextant | The index arm traverses the graduated arc. |
| 11 | Rescue beacon | Two aerials unfold and the lamp pulses. |

## Rebuild

Run from this directory with the game dependencies, Python Playwright and Blender 4.3.2 installed. Set CHROME_BIN to the Chromium executable if it is outside /tmp. The GLB exporter samples each model at 37 stages of opening, checks floor contact and size, reloads the binary clip, compares closed and open poses, renders two frames, and checks WebGL memory disposal.

```sh
python3 relics24_export.py
python3 relics24_board.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P relics24_blend.py -- --render
blender -b /tmp/relics24.blend -t 2 --python-exit-code 1 -P relics24_blend.py -- --check
```

The gallery in Blender contains a separate collection for each model, twelve detail cameras and one overview. Scrub frames 0–180 at 30 fps. Frame 90 shows the open state. F12 renders through the active camera with the packed materials and gallery lighting.

## Hand deliveries

The second set comes from `tokens24.js`. Load that file alongside `relics24.js` and call `token24(index)` using the same interface. These 12 models match the optional hand deliveries in `calls24.txt`. Their motion is a display animation. The objects are scaled to fit the same inspection camera, so their world dimensions need adjusting for everyday use.

| GLB | Delivery object | GLB | Delivery object |
| --- | --- | --- | --- |
| 00 | Nell’s thimble | 06 | Yellow helmet |
| 01 | Scarlet scarf | 07 | Enamel bowl |
| 02 | White feather | 08 | Wedding bouquet |
| 03 | Tunnel seeds | 09 | Room key |
| 04 | Greenhouse key | 10 | Gold visor and orbital sunrise |
| 05 | Folded star | 11 | Flight gloves |

```sh
TOKENS24=1 python3 relics24_export.py
TOKENS24=1 python3 relics24_board.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P relics24_blend.py -- --tokens
blender -b /tmp/tokens24.blend -t 2 --python-exit-code 1 -P relics24_blend.py -- --tokens --check
```
