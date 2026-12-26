"""Collect checked Blender workbooks and matching GLBs without changing axes."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import sys,json,struct
target=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/South_Port_3D_V32.zip')
groups=[
    ('01_Flight_Deck','aviator32',3),
    ('02_Room_Tone_Exteriors','skyline32',3),
    ('03_Room_Tone_Interiors','suites32',3),
    ('04_The_Short_Count_Exteriors','fronts32',6),
    ('05_The_Short_Count_Interiors','venueRooms32',6)
]
with ZipFile(target,'x',ZIP_DEFLATED,compresslevel=5) as out:
    out.writestr('Start_Here.txt','''THE EBB LINE   /   SOUTH PORT     32

Open a .blend file in Blender 4.3 or later to inspect the collections, cameras
and materials. Each GLB is also usable on its own. Coordinates in the individual
GLB placement guides use Y up and metres. Blender uses Z up.

01    Three aircraft studies including Nightglass, Hail and Petrel 29.
02–03 The Orison, St. Alden and Studio Nine. Use the exterior and upper-floor
      interiors as separate sets. The game hides the outer shell upstairs.
04–05 Six new street venues. Each interior matches a shell with the same name.
      Its origin is (0, 0.062, 8) relative to the shell in GLB coordinates.

Artists can change the meshes and materials here. The first-person flight
instrument display, mission decisions, actors, spoken dialogue, object actions,
and the grade seen through the game camera run in the HTML build. The public
interiors present a static pose of their moving objects. The Blender versions
use local lights, with some screen-space and projected effects omitted.
''')
    for name,folder,n in groups:
        path=Path('/tmp')/folder
        blend,=path.glob('*V32.blend')
        archive,=path.glob('*V32.zip')
        out.write(blend,name+'/'+blend.name)
        with ZipFile(archive) as z:
            assert not z.testzip()
            assert sum(f.endswith('.glb') for f in z.namelist())==n
            for f in z.namelist():
                assert Path(f).name==f
                data=z.read(f)
                if f.endswith('.glb'):
                    tag,version,length,size,ft=struct.unpack_from('<4sIII4s',data)
                    assert tag==b'glTF' and version==2 and length==len(data) and ft==b'JSON'
                    assert json.loads(data[20:20+size])['meshes']
                out.writestr(name+'/GLB/'+f,data)
with ZipFile(target) as z:
    assert not z.testzip()
    print(target.name,'OK',len(z.namelist()),target.stat().st_size)
