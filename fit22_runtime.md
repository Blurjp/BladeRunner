# South Port 22 · Runtime characters

Six independently importable GLBs. Triangle counts include the entire visible character, including the hair fibers, glasses and every costume primitive. Each uses one 23-bone armature, six expression targets, the Idle, Walk, Talk and Run clips, and three embedded PBR images. The skinned uniform and accessories use vertex color. Enable COLOR_0 in their materials when bringing the meshes into another renderer.

| Character | Body | Wardrobe and eyewear | Hair | Total |
| --- | ---: | ---: | ---: | ---: |
| Claudia Moss | 39,808 | 5,236 | 3,056 | 48,100 |
| Simon Wardell | 39,812 | 5,344 | 2,944 | 48,100 |
| Anika Perera | 40,162 | 4,688 | 3,104 | 47,954 |
| Walter Dean | 37,400 | 7,676 | 3,024 | 48,100 |
| Mateo Solis | 37,716 | 7,972 | 3,072 | 48,760 |
| Grace Ito | 32,636 | 14,016 | 2,472 | 49,124 |

Runtime variants retain complete selected hair strands and share the baked hairstyle underneath. The cinematic pack has denser strand silhouettes. Topology-aware body reduction locks the boundaries of UV islands and protects head and hand regions. Every triangle touching the region above 1.5 metres in bind space retains its original positions, normals, skinning, UVs and expression deltas. The three embedded images are byte-identical to their corresponding cinematic assets.

The CPU tests re-open each file with Three.js, compare facial attributes and sample the four animated clips. Blender 4.3.2 independently imports all six with the embedded textures and evaluates posed clothing vertices. These tests do not exercise Unreal Editor or establish hardware frame rates. The meshes expose facial controls. Timed audio, expression curves and the editable groom belong to the separate Blender session.

## Rebuild from the V22 source folder

Requires NumPy, VTK, Node, the project's Three.js installation and Blender.

```sh
python fit22_lod.py /tmp/South_Port_GLB_V22 /tmp/South_Port_Runtime_V22
node fit22_lod_test.mjs /tmp/South_Port_GLB_V22 /tmp/South_Port_Runtime_V22
blender -b --factory-startup -t 2 --python-exit-code 1 -P fit22_verify.py -- /tmp/South_Port_Runtime_V22
```
