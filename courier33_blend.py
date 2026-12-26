"""Import and verify the Nightjar ferry in Blender 4.3.
Run courier33_export.py first. See that file for Blender commands.
"""
from pathlib import Path
import json, math, os, sys
import bpy
from mathutils import Vector

out=Path(os.getenv('NIGHTJAR_OUT','/tmp/courier33'))
report=json.loads((out/'report.json').read_text())

def validate():
    D=bpy.data
    sc=bpy.context.scene
    assert len(D.cameras)==len(report['views']) and len(sc.timeline_markers)==len(report['views'])
    assert len(D.lights)==5 and len(D.images)>=2
    assert all(img.packed_file for img in D.images if img.type=='IMAGE' and img.source=='FILE')
    meshes=[o for o in sc.objects if o.type=='MESH']
    moving=[o for o in sc.objects if o.animation_data and o.animation_data.action]
    count=sum(sum(len(poly.vertices)-2 for poly in o.data.polygons) for o in meshes)
    assert count==report['triangles'],count
    assert len(moving)==report['tracks']
    sc.frame_set(1)
    poses=[o.matrix_world.copy() for o in moving]
    sc.frame_set(20)
    assert all((o.matrix_world!=m) for o,m in zip(moving,poses))
    sc.frame_set(1)
    print('Validated',count,'triangles,',len(moving),'mobile assemblies,',len(sc.timeline_markers),'shots,',len([i for i in D.images if i.packed_file]),'images')
if '--check' in sys.argv:
    validate()
    sys.exit(0)

bpy.ops.wm.read_factory_settings(use_empty=True)
D=bpy.data
sc=bpy.context.scene
sc.name='South Port • Nightjar'
sc.render.engine='CYCLES'
sc.cycles.samples=28
sc.render.resolution_x=1920
sc.render.resolution_y=1080
sc.frame_start=1
sc.frame_end=96
sc.render.fps=24
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=D.worlds.new('Rainy dusk')
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.088,.136,.206,1)
bpy.ops.import_scene.gltf(filepath=str(out/'Nightjar_V33.glb'))
rig=D.collections.new('Inspection lights and cameras')
sc.collection.children.link(rig)
def xyz(v):
    return Vector((v[0],-v[2],v[1]))
def place(data,p,aim):
    ob=D.objects.new(data.name,data)
    rig.objects.link(ob);ob.location=xyz(p)
    ob.rotation_euler=(xyz(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob
for idx,(key,view) in enumerate(report['views'].items()):
    data=D.cameras.new(str(idx+1)+' • '+key.title())
    data.lens=28 if key!='onboard' else 24
    ob=place(data,view[:3],view[3:6])
    sc.timeline_markers.new(data.name,frame=1+idx*16).camera=ob
    if idx==0:sc.camera=ob
for key,p,color,power,radius in [
    ('Flight path',(-21,37,-30),(1,.79,.62),38000,22),
    ('Terminal',(28,28,14),(.44,.77,1),37600,19),
    ('Haze',(-27,-4,20),(.17,.76,1),27500,14),
    ('Caution',(12,3,11),(1,.42,.17),3750,7),
    ('Bridge',(14,11,-19),(.61,.81,1),7142,7)]:
    lamp=D.lights.new(key,'AREA')
    lamp.shape='DISK';lamp.size=radius;lamp.energy=power;lamp.color=color
    place(lamp,p,(0,0,0))
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        space=ar.spaces.active
        space.overlay.show_overlays=False;space.region_3d.view_perspective='CAMERA'
        space.region_3d.view_camera_zoom=11
        space.shading.color_type='MATERIAL'
bpy.ops.file.pack_all()
validate()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Nightjar_V33.blend'))
