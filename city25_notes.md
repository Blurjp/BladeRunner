# Outer districts

From the motor pool, select Minnow, Kite, Ox, Lucent or Daybreak, then choose Open city. Claret uses the fixed rail corridor. The signal route is optional. You can abandon it and return from any direction.

| Control | Action |
| --- | --- |
| W / S | Thrust forward or reverse |
| A / D | Turn left or right |
| E / Q | Climb or descend in aircraft |
| X | Coast to a hold or release it |
| V | Cycle chase, offset and forward views |
| P or Space | Pause or resume |
| B | Walk inside the vehicle or return to the helm |
| N | Toggle weather where available |
| Esc | Return to the motor pool from the helm |

The radar turns with your vehicle. The yellow arrow marks the vehicle and the small cyan marker points to the next transmitter. Darker blocks are below your altitude. Drive through the illuminated marker to receive a short message. The first six messages follow a family on the night service. Subsequent stops carry local notices. Discoveries belong to the current outing and leave campaign progress unchanged.

## Runtime

The simulation keeps global coordinates in metres, moving a neighbourhood of 64 parcels around an origin close to the player. Each 80 m parcel is seeded from its absolute address. Returning to a block reproduces the same building heights, signs, offsets and roof equipment. X and Z travel have no designed outer boundary. Aircraft operate from 1.2 m to 169 m above datum and can rise over the tallest roof. Buildings, quays and rooftop structures share their generated positions with the collision system. The angular motion and translation use substeps up to 1/60 second each.

These blocks reuse a finite collection of facade textures, signs and district names. The open-city shops and tower interiors are scenery. Story locations and vehicle cabins have their own interactions. Decorative air traffic has no collision simulation. The radar uses simple parcel footprints. The simulation treats each hull as three overlapping circles, with a conservative footprint for the wings.

## Verification

```sh
node city25_signal.mjs
python city25_view.py --chrome /path/to/chromium
```

The Node steering test follows seven transmissions per craft with ordinary control inputs and verifies clean clearance. Run the browser check with the source dependencies, Python Playwright and a WebGL2-capable Chromium executable. The harness exercises five launch views, the first transmitter, pause and cabin drift, reverse, steering, alternate cameras, altitude, multi-block travel, full damage, repair, disposal and road or canal impacts. It renders the unprocessed Three.js scene with a minimal test HUD. Run the packaged game for final appearance and cabin integration.
