"""Bundle verified scenes exported by the four authoring scripts and combined33.py."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import os
import struct

out=Path(os.environ.get("PACK33","/mnt/data/Nightjar_3D_V33.zip"))
summary="""THE EBB LINE    /    Return Address    /    Scene kit 33

Start with Nightjar_Complete_V33.blend in Blender 4.3 or later.
The first scene shows the complete ferry. The second hides the hull for
an interior camera. The cabin is aligned to the ferry at deck height.
The two scenes share objects and actions. Images are packed.

The other four .blend files are the individual editable sets. Use the
timeline to preview the lock, fans, lanterns, bookcase and printing press.
The four GLBs are exchange files in metres with positive Y up. The ferry
faces local negative Z. Set the deck origin at Y = -1.8 in hull space.
To fit the residence, place the floor centre 8 m toward positive Z from
the building centre, 0.062 m above the pavement. The placement files give
local inspection and conversation marks, including the sliding gate.

Character rigs, speech, six status lamps, weather, city traffic, pathfinding,
lighting events and the playable story are supplied by the browser game.
"""
groups=[('courier33','Nightjar'),('salon33','Nightjar_Salon'),('pierfront33','West_Pier_Front'),('pier33','West_Pier')]
with ZipFile(out,'x',compression=ZIP_DEFLATED,compresslevel=6) as archive:
    archive.writestr('Readme.txt',summary)
    complete=Path('/tmp/salon33/Nightjar_Complete_V33.blend')
    archive.write(complete,complete.name)
    for key,name in groups:
        base=Path('/tmp',key)
        for ext in ('glb','blend'):
            f=base/(name+'_V33.'+ext)
            assert f.stat().st_size>500000
            if ext=='glb':
                data=f.read_bytes()
                tag,version,size,n=struct.unpack_from('<4sIII',data)
                assert tag==b'glTF' and version==2 and size==len(data)
                gltf=json.loads(data[20:20+n])
                assert gltf['meshes'] and all('uri' not in x for x in gltf.get('images',[]))
                print(f.name,len(gltf['meshes']),'mesh definitions',len(gltf.get('animations',[])),'clips')
            archive.write(f,'Sets/'+name+'/'+f.name)
        if key in ('salon33','pier33'):
            with ZipFile(next(base.glob('*.zip'))) as pack:
                archive.writestr('Sets/'+name+'/Placement.json',pack.read('Placement.json'))
        elif key=='courier33':
            archive.write(base/'report.json','Sets/Nightjar/Camera_marks.json')
with ZipFile(out) as test:
    assert test.testzip() is None
    print(out,out.stat().st_size)
