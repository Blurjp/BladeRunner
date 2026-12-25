"""Reimport every FBX into independent, empty Blender scenes, including material links."""
import sys,bpy,json,math
from pathlib import Path
raw=Path(sys.argv[-1]).resolve()
manifest=json.loads((raw/'Materials.json').read_text())
reports={}
for name,asset in manifest['assets'].items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(raw/(name+'.fbx')),use_image_search=False)
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
    assert len(objs)==1,name
    o=objs[0]
    o.data.calc_loop_triangles()
    n=len(o.data.loop_triangles)
    from mathutils import Vector
    corners=[o.matrix_world@Vector(p) for p in o.bound_box]
    measured=[[round(fn(p[i] for p in corners),5) for i in range(3)] for fn in (min,max)]
    slots=[m.name for m in o.data.materials]
    print(name,n,measured,slots==asset['slots'],flush=True)
    assert all(abs(measured[k][i]-asset['bounds_m'][k][i])<.001 for i in range(3) for k in range(2))
    assert n==asset['triangles'] and len(o.data.uv_layers)==1
    assert sorted(slots)==sorted(asset['slots'])
    images=set()
    for mat in o.data.materials:
        for node in mat.node_tree.nodes:
            if node.type=='TEX_IMAGE':
                im=node.image
                assert im and min(im.size)>0,(mat.name,im)
                images.add(Path(bpy.path.abspath(im.filepath)).stem)
    expected={manifest['materials'][m]['texture'] for m in slots if 'texture' in manifest['materials'][m]}
    print('Images',len(images),len(expected),flush=True)
    assert images==expected, (name,expected-images,images-expected)
    reports[name]=dict(triangles=n,parts=asset['parts'],slots=len(slots),textures=len(images),bounds_m=measured)
assert len(reports)==7
(raw/'RoundTrip.json').write_text(json.dumps(dict(blender=bpy.app.version_string,meshes=reports),indent=2))
