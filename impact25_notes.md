# Impact response

Use the motor pool to take manual control. Keep the centre line to strike the first load at about 174 metres. The collision is detected at the leading edge of each hull. Steering clear or climbing around a drone avoids contact. On Claret, brake to 75 km/h or below during the final 46 metres before the speed gate. Its arm lifts and turns green. Guidance clears all six courses when left undisturbed.

The six hulls use different compound collision envelopes. A swept contact test catches fast crossings between rendered frames. Each impact removes the obstacle, pushes its individual components apart, dents and darkens local hull geometry, slows the vehicle and vents steam or smoke. The vent and the contact region are separate. Fragments can spin, fall and skid on concrete, meet drag and buoyancy in the canal or drift in low gravity. Particle age and count limits keep the effect bounded.

## Integration

- Construct one instance per vehicle with `impact25(r,k,w)` and retain it in the scene's disposal list.
- Call `step(dt)` after the hull transform and animation update. Passing a second object with world displacement in `x` and `z` suppresses lane traffic and advances fragments in the free-city frame.
- `health` is an integer from 0 to 100. `events` counts accepted impacts, `pieces` counts rigid fragments and sparks, `warning` is HUD text, and `shake` is a decaying scalar for the camera.
- `hit(power, side)` accepts a fraction of full damage up to 1 or a number of damage points greater than 1. Negative side values indicate port.
- `repair()` restores original position and colour arrays and normal health. Passed obstacles stay gone. `reset()` also repopulates the course and clears the event count. `dispose()` removes the simulation and releases its owned GPU resources.

The game uses an approximate impact model. The contact volumes cover major components and treat each moving load as a simplified solid. Parts separate at predefined construction seams. The simulation omits fragment-to-fragment collisions, structural stress propagation and persistent wrecks. Damage is confined to the runtime model.

## Verification

Run these from the source directory with the bundled Three.js dependency. The renderer checks also require Python Playwright and a WebGL2-capable Chromium executable.

```sh
node impact25_test.mjs
python impact25_view.py --chrome /path/to/chromium
```

The Node checks exercise 79 traversals with the source fleet and lane integrator, including undisturbed guidance, acceleration, collision, clearance, buffer restoration and teardown. They isolate the impact simulation from the full game HUD, cabin and low-health cutoff. The renderer check takes three views per vehicle. Use the raw views for shader and placement inspection. The full game adds its own fog, rain, postprocessing, sound and overlays.
