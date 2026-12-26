"""Assemble the two independent, editable shots after verifying the exports."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os,json
target=Path(os.getenv("COLLECTION36","The_Ninth_Bell_3D_V36.zip"))
a=Path(os.getenv("FINCH36_OUT","/tmp/finch36"))
b=Path(os.getenv("FACADE36_OUT","/tmp/facade36"))
files=[p/(name+ext) for p,name in [(a,'Finch_09_V36'),(b,'Orison_Facade_V36')] for ext in ['.blend','.glb']]+[b/'orison36.json']
for f in files:
    assert f.is_file() and f.stat().st_size>10000
    if f.suffix=='.glb':
        data=f.read_bytes()
        assert data[:4]==b'glTF' and int.from_bytes(data[8:12],'little')==len(data)
        doc=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
        assert doc['animations'] and len(doc['animations'][0]['channels'])>=9
assert json.loads(files[-1].read_text())['fragments']==144
with ZipFile(target,'x',compression=ZIP_DEFLATED,compresslevel=6) as z:
    for f in files:z.write(f,f.name)
    z.writestr('README.txt',"""THE EBB LINE  /  THE NINTH BELL     V36
Original game assets. Two separate local scenes at 30 fps, metre scale.
Blender 4.3.2 and glTF 2.0.

Finch 09
Open the .blend and scrub frames 0–240. Camera follows the tender on its
approach, clamp extension at frame 99 and return from 150. The .glb includes
the same geometry and movement in local bay coordinates. The game handles
tether sag, pilot input, approach assistance and spotlight tracking separately.
The cycle shows recovery of the call box, before the player chooses a route.

The Orison
Frames 1–181. The east facade changes at frame 22 and 144 pieces move away
from the opening. The timeline has three inspection cameras in Blender.
This is the local exterior with a mesh swap and baked trajectories. The
game calculates the cut in its shaders at the point of impact. The export
omits the WebGL canvas textures, surrounding city and aircraft. The incident
uses the radio call scenario's 61 m/s, 46 MJ input, so the impact study in
the game at full Nightjar speed can produce a different cut. orison36.json
includes the original strike, scene origin and reference samples.

For driving, piloting and mission controls, open the separate game HTML.
""")
with ZipFile(target) as z:assert len(z.namelist())==6 and z.testzip() is None
print(target.name,target.stat().st_size)
