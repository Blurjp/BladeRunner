"""Pack exposed models and the demonstration of runtime destruction."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os

ships=Path(os.getenv("CHASE_OUT","/tmp/pursuit34"))
simulation=Path(os.getenv("WRECK34_OUT","/tmp/wreck34"))
dest=Path(os.getenv("PACK34","Nightjar_3D_V34.zip"))
kit=[ships/n for n in ("Nightjar_V34.blend","Kestrel_V34.glb","Harrier_V34.glb","Pursuit_V34.blend")]
kit.extend(simulation/("Nightjar_Impact_V34."+n) for n in ["blend","glb"])
kit.extend([Path("visuals34/alloy.jpg"), Path("artwork34.json")])
notes="""THE EBB LINE    /    DEAD LETTER    /    V34

Open the .blend files with Blender 4.3.2 or a compatible later version.
Use the scene selector in Nightjar_V34.blend to switch between the complete
vessel and its cabin cutaway. Both share the same geometry and materials.
Use the timeline markers to switch cameras. The ship continues to use
the V33 passenger hull. The new finish is packed in the material nodes.

Pursuit_V34.blend contains the Kestrel and Harrier in formation with
animated drives. The individual craft are supplied as GLB files too.

Nightjar_Impact_V34.blend is a baked flight into a test tower at 63 m/s.
Scrub frames 1 to 181 at 30 fps. Contact begins at frame 22. The motion
of 27 hull sections and 64 small fragments comes from a run of the same
Rapier solver as in the game. The GLB carries the animated craft and its
fragments. The test building, cameras and spark lighting live in Blender.
To vary the strike, change the initial conditions in wreck34_export.py
and regenerate both files. The keyframes in Blender do not recompute.

The standalone game runs its own physics, characters, rain, smoke and
dialogue. These Blender studies have no interactive controls or NPCs.
Source branch on GitHub
https://github.com/Blurjp/BladeRunner/tree/the-ebb-line
"""
with ZipFile(dest,'x',ZIP_DEFLATED,compresslevel=6) as z:
    for path in kit:
        assert path.is_file(),path
        z.write(path,path.name)
    z.writestr('README.txt',notes)
with ZipFile(dest) as z:
    assert z.testzip() is None
    print(dest,dest.stat().st_size,z.namelist())
