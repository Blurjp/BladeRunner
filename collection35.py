"""Pack editable flight models, the solver bake and numerical review data."""
from pathlib import Path
import os,json
from zipfile import ZipFile,ZIP_DEFLATED
root=Path(os.getenv('AIRFRAME_OUT','/tmp/air35'))
shots=Path(os.getenv('WRECK35_OUT','/tmp/wreck35'))
out=Path(os.getenv('PACK35','Nightjar_3D_V35.zip'))
text="""THE EBB LINE    /    AFTERSHOCK    /    035

AIRFRAMES
Open Airframes_V35.blend in Blender 4.3.2 or a compatible later version.
Choose among the five cameras. Nightjar is the mail carrier. The Kestrel
is the red courier and the Harrier flies escort. Each aircraft also has an
individual GLB at its neutral export pose with moving assemblies. The
real-time contrails and cockpit interface live in the HTML game.

IMPACT
Open Nightjar_Impact_V35.blend. Scrub frames 1 to 181 at 30 fps. Contact
starts on frame 22. Switch camera to inspect the front and motor mounts.
Per-mesh shape keys record the skin in a local frame. Parent trajectories
come from the collision solver. The matching GLB has both sets of tracks
but omits the test tower, cameras, spark lighting, or other set dressing.

This fixture uses 63 m/s normal velocity, a tangential component and a
42 m starting altitude. It is an independent test of the playable model.
To experiment in game open High Water, press O then 7, choose 1 to 4,
and press F. You can regain the helm with B after the low speed test.

impact35.json includes frame timing, reference transforms, contact totals
and solver statistics. Peak displacement is measured in each assembly's
local frame. The total of torn beams includes beams severed when a joint
released. stressTears counts beams that failed directly under strain.
These are game parameters. The simplified shapes and material constraints
have not been calibrated against real aircraft crash tests.

To rebake from the source checkout, see wreck35_export.py. Change its
test fixture and rerun the two export commands and the file check. The
Blender animation is a sampled result with editable keys.

Source branch
https://github.com/Blurjp/BladeRunner/tree/the-ebb-line
"""
parts=[root/key for key in ('Airframes_V35.blend','Kestrel_V35.glb','Harrier_V35.glb','Nightjar_V35.glb')]
parts += [shots/key for key in ('Nightjar_Impact_V35.glb','Nightjar_Impact_V35.blend','impact35.json')]
parts += [Path('visuals34/alloy.jpg'),Path('artwork34.json')]
with ZipFile(out,'x',ZIP_DEFLATED,compresslevel=5) as z:
    z.writestr('README.txt',text)
    for part in parts:z.write(part,part.name)
    z.write(root/'report.json','Airframes.json')
with ZipFile(out) as z:
    assert z.testzip() is None
    assert json.loads(z.read('impact35.json'))['morphs']>0
    print(out,out.stat().st_size,z.namelist())
