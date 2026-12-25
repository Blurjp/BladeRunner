# The Ebb Line / Between Stations

## The twelve passengers

The game assigns two passengers to each vehicle. All twelve keep their existing names and radio IDs in face-to-face scenes.

| Vehicle | First passenger | Second passenger |
| --- | --- | --- |
| Minnow | 42 Nell Ford, net maker | 43 Darius Penn, launch pilot |
| Claret | 44 Alma Ross, platform violinist | 45 Vincent Wells, tunnel cleaner |
| Kite | 46 Joy Lake, ward secretary | 47 Ted Miles, lift technician |
| Ox | 48 Dana Reed, union delegate | 49 Luis Moss, dispatch cook |
| Lucent | 50 Esther Rowe, night florist | 51 Robin Pike, room steward |
| Daybreak | 52 Faith Brooks, vacuum welder | 53 Warren Dean, air officer |

## Working in Blender

Open `Passengers_V25.blend` in Blender 4.3.2. Use Rendered view or F12 to inspect the materials. The camera jumps to the next passenger every 24 frames. Unlock the camera view with Numpad 0 to see the full body and the original portrait mounted alongside each actor.

Each collection has a skinned full body, its own 23-bone armature, bone-mounted kit, camera and lights. The hair curves can be reshaped in Edit Mode. Darius has a shaved head. The studio keeps a neutral pose for comparing faces. Each armature has Idle, Walk, Run and Talk actions available through the Action Editor. Dialogue and automatic lip cues run in the game.

Select an actor mesh and open Object Data Properties. Leave **Portrait fit** and **Garment cut** at 1 for the fitted character. Try JawOpen, Wide, Round, Smile, Blink and BrowRaise independently. JawOpen drives the material around the lips. Blink fades the eye highlights.

## Scope of the fit

The source portraits are the existing Higgsfield images numbered 24 through 35 in `visuals24`. Single-view projection works best near the front of each face. The profile, ears, teeth, back of the head and clothing rely on the Eli, Jett or Lev source mesh and the fitted additions. The three base meshes share movement clips and retain their original topology. Fine strands, the ends of long braids and rigid tabs can pass through a collar in extreme poses.

The WebGL renderer uses a cloth cage, a spring response for loose hair on Nell, Alma and Faith, and a seam calibrated to each donor for the oral shadow. Cycles uses editable curves and the neutral fitted pose. Differences in highlights, cloth motion and strand shape are expected.

## Rebuild and verify

Run commands from the V25 source directory. The baked landmarks and cast data are already included. NumPy and SciPy are needed only to rebuild the cast. Recreate the landmark file with `python cast25_landmarks.py` only after replacing a portrait, with OpenCV and MediaPipe Face Mesh available. The board and browser checks use Playwright and Chromium. Set `CHROME_BIN` to the installed executable if it differs from `/tmp/chromium`.

```sh
python cast25_bake.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P cast_stage25.py -- /tmp/Passengers_V25.blend
blender -b /tmp/Passengers_V25.blend -t 2 --python-exit-code 1 -P cast_stage25.py -- --check --proof /tmp/passengers25finish --width 324 --samples 20
python cast_stage25.py --board /tmp/passengers25finish /tmp/Passengers_V25.jpg
```

After building the game source, run the isolated WebGL cast test. It replaces the game loop in memory. It checks portrait loading, vertex and mouth counts, numeric positions through all four movement clips, a visible jaw control and a rendered frame for each actor.

```sh
python cast25_check.py /tmp/passenger_live.jpg
```

The same test can also use an adjacent V24 build as a fixture for the legacy renderer by passing its folder as the second argument. No build files are overwritten by the test.

## Full-body rehearsal

These commands render a walking actor and an idle actor side by side for each vehicle. The temporary poses and framing leave the editable Blender study unchanged.

```sh
blender -b /tmp/Passengers_V25.blend -t 2 --python-exit-code 1 -P cast25_full.py -- /tmp/passenger_pairs
python cast25_full.py --board /tmp/passenger_pairs /tmp/Passengers_V25_full.jpg
```
