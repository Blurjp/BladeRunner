# The Ebb Line · South Port 22

## Editable scene

Open South_Port_Cast_V22.blend in Blender. Frame 1 starts six consecutive English dialogue takes at 24 fps. The timeline cuts from a full-body fitting to each portrait at the 56-frame mark. The camera names start with Fitting or Portrait. The actor collections contain the two packed image references, armature, body, groom, and skinned garment sections. The concept planes are visible in the editor and hidden from the camera.

Use rendered shading for the portrait, weave and dye layers. The two fit keys are additive and should each remain at 1 for normal animation. Change the body shape and the garment together when editing proportions. The underlayers retain parts of the original Jett, Eli and Lev silhouettes. The new meshes interpret six Higgsfield costume boards, including the medic's harness and the observatory mantle. Some patterns differ from the source boards, notably the two longer underlying coats.

## Runtime and exchange

The web game calls fit22(r,p,k) immediately after castPerson21 on a fresh character clone. This installs the Body fit morph and 2–3 new weighted garment layers. It keeps the existing speech controls, rig and coat simulation. The new costume layers use bone weights. No separate cloth collision simulation is applied to the added outer layers.

Each GLB contains one 23-bone skeleton, a fitted body and a second skinned mesh containing gear and groom primitives. Both meshes share the armature. Set the material to read vertex color on the costume and groom if your importer ignores COLOR_0. A 2048 px albedo bake carries portrait and garment dye in the original body UVs. Normal and packed roughness/metalness maps are embedded. The six exported morphs are JawOpen, Blink, BrowRaise, Smile, Round and Wide. The body and portrait fits are applied to the bind mesh. The clips are Idle, Walk, Talk and Run. Dialogue audio, timed expressions and shading controls remain editable in the Blender file. The GLBs contain movement clips and facial controls only.

| Character | Body triangles | Clothing triangles | Total with groom and accessories |
| --- | ---: | ---: | ---: |
| Claudia Moss | 40,162 | 5,236 | 90,502 |
| Simon Wardell | 49,856 | 5,344 | 94,392 |
| Anika Perera | 40,162 | 4,688 | 106,322 |
| Walter Dean | 39,940 | 7,676 | 98,656 |
| Mateo Solis | 49,856 | 7,972 | 82,020 |
| Grace Ito | 40,162 | 12,816 | 122,514 |

These are close-range assets. The fiber grooms account for most of the additional triangles. Plan lower-detail hair for large crowds. The export was re-opened and exercised in Three.js and Blender 4.3.2. Unreal Editor import, cloth penetration under arbitrary retargeted poses and console performance remain untested.

## Reproduce from the game source

Run these commands from V22 with Node, the project's Three.js dependencies and Blender available. Give each bake an empty destination to avoid reusing an earlier albedo.

```sh
node fit22_test.mjs --bake /tmp/fits22.json
blender -b -t 2 --factory-startup --python-exit-code 1 -P cast21_stage.py -- /tmp/baseCast22.blend
blender -b /tmp/baseCast22.blend -t 2 --python-exit-code 1 -P fit22_stage.py -- /tmp/fits22.json /tmp/South_Port_Cast_V22.blend --proof /tmp/fit22 --samples 40 --width 368 --reference visuals22
blender -b /tmp/South_Port_Cast_V22.blend -t 2 --python-exit-code 1 -P fit22_bake.py -- /tmp/bake22
node fit22_test.mjs --glb /tmp/bake22 /tmp/South_Port_GLB_V22
blender -b --factory-startup -t 2 --python-exit-code 1 -P fit22_verify.py -- /tmp/South_Port_GLB_V22
bash fit22_sheet.sh /tmp/fit22 /tmp/South_Port_Fittings_V22.jpg
```
