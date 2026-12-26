"""Build and verify the exterior incident as an editable Blender sequence.

node facade36_export.mjs
blender -b -t 2 --factory-startup --python-exit-code 1 -P facade36_blend.py --
blender -b -t 2 /tmp/facade36/Orison_Facade_V36.blend --python-exit-code 1 -P facade36_blend.py -- --check
"""
import json
import math
import os
from pathlib import Path
import sys

import bpy
from mathutils import Vector

out=Path(os.environ.get('FACADE36_OUT','/tmp/facade36'))
info=json.loads((out/'orison36.json').read_text())
stem=out/'Orison_Facade_V36'
D=bpy.data

def xyz(x,y,z):
    return Vector((x,-z,y))

def check():
    sc=bpy.context.scene
    assert sc.frame_start==1 and sc.frame_end==info['last'] and sc.render.fps==info['fps']
    assert sc.camera and sc.camera.animation_data
    obj=[a for a in sc.objects if a.name.startswith(('Detached cladding ','Window shards ','Welding arc '))]
    assert len(obj)==info['fragments'],len(obj)
    assert all(a.animation_data and a.animation_data.action for a in obj)
    assert len(D.cameras)==3
    errors=[]
    for i,(frame,*_) in enumerate(info['samples'][0]['points']):
        sc.frame_set(frame)
        for group in info['samples']:
            f,x,y,z=group['points'][i]
            assert frame==f
            errors.append((D.objects[group['name']].matrix_world.translation-xyz(x,y,z)).length)
    assert max(errors)<.0005,max(errors)
    for frame in [1,21,22,66,181]:
        sc.frame_set(frame)
        assert (D.objects['Exposed structure'].scale.x>.5)==(frame>=22)
        assert (D.objects['East facade / before impact'].scale.x>.5)==(frame<22)
    assert not D.libraries
    print('Orison checks passed.',len(obj),'animated fragments,',len(errors),'position samples, max error',max(errors),flush=True)
    sc.frame_set(1)

if '--check' in sys.argv:
    check()
    sys.exit(0)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='The Orison / Ninth Bell'
sc.frame_start=1
sc.frame_end=info['last']
sc.render.fps=info['fps']
sc.render.engine='CYCLES'
sc.cycles.samples=64
sc.cycles.use_adaptive_sampling=True
sc.cycles.use_denoising=False
sc.cycles.adaptive_threshold=.025
sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2
sc.cycles.sample_clamp_indirect=5
sc.render.resolution_x=1920
sc.render.resolution_y=1080
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=D.worlds.new('Late service')
sc.world.use_nodes=True
env=sc.world.node_tree.nodes['Background']
env.inputs[0].default_value=(.14,.24,.38,1)
env.inputs[1].default_value=.62
bpy.ops.import_scene.gltf(filepath=str(stem)+'.glb')
for act in D.actions:
    shift=1-act.frame_range[0]
    if shift:
        for c in act.fcurves:
            for p in c.keyframe_points:
                p.co.x+=shift
            c.update()
# Use scene-local coordinates for a portable kit with no external assets.
rig=D.collections.new('North wing / camera and lighting')
sc.collection.children.link(rig)
def make(name,data,position,target):
    o=D.objects.new(name,data)
    rig.objects.link(o)
    o.location=Vector(position)
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    return o

focus=xyz(*info['center'])
camera=make('01 / East curtain wall',D.cameras.new('East camera'),(49,-15,32),focus)
camera.data.lens=46
camera.data.clip_end=900
sc.camera=camera
for f,p,target,lens in [(1,(48,-18,34),(18,0,28),44),(21,(44,-13,31.7),(18,0,27),42),
                        (24,(44.34,-12,31.65),(18,0,26.6),42),(39,(45,-9,30),(18,0,25.8),41),
                        (87,(51,1.3,23),(19,0,20.1),35),(130,(52,10,21),(19,0,18),36),
                        (181,(45,18,24),(18,0,25),45)]:
    camera.location=p
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=lens
    camera.keyframe_insert(data_path='location',frame=f)
    camera.keyframe_insert(data_path='rotation_euler',frame=f)
    camera.data.keyframe_insert(data_path='lens',frame=f)
make('02 / Exposed office',D.cameras.new('Close camera'),(35,7,28.6),focus).data.lens=32
make('03 / Skyline',D.cameras.new('Exterior camera'),(93,-72,58),(0,0,44)).data.lens=25
def lamp(name,p,color,watts,size,target=focus,typ='AREA'):
    data=D.lights.new(name,typ)
    data.energy=watts
    data.color=color
    if typ=='AREA':
        data.shape='DISK'
        data.size=size
    else:
        data.shadow_soft_size=size
    make(name,data,p,target)
    return data
lamp('Street rain',(45,-18,55),(.49,.75,1),8700,23)
lamp('Street sign',(25,29,19),(1,.40,.14),5850,17)
lamp('North strip',(-11,19,75),(.43,.85,1),11500,22)
lamp('Lower return',(30,-9,4),(.28,.51,.75),2800,16)
flash=lamp('Fault',(20,-2,27),(1,.26,.055),0,2.1,typ='POINT')
for f,power in [(1,0),(21,0),(22,18800),(25,4300),(30,630),(32,3900),(38,0),(44,590),(49,0),(83,0),(84,440),(88,0)]:
    flash.energy=power
    flash.keyframe_insert(data_path='energy',frame=f)
for name,f in [('Intact bays',1),('First contact',22),('Exposed floors',38),('Street level',99),('Aftermath',155)]:
    sc.timeline_markers.new(name,frame=f)
bpy.ops.mesh.primitive_plane_add(size=450,location=(0,0,-.03))
road=bpy.context.object
road.name='Waterline / apron'
mat=D.materials.new('Rain-black pavement')
mat.use_nodes=True
bs=mat.node_tree.nodes['Principled BSDF']
bs.inputs['Base Color'].default_value=(.042,.071,.11,1)
bs.inputs['Roughness'].default_value=.28
bs.inputs['Metallic'].default_value=.34
road.data.materials.append(mat)
D.texts.new('Read me').write(
    'The Orison, east wing / The Ebb Line V36. Play frames 1–181 at 30 fps. Contact is on frame 22.\n'
    'The exterior and moving fragments use the in-game hotel and impact system. The contact is the rescue setup, '
    'with no aircraft in this standalone view. The opening uses a baked mesh swap. The glass, plates and sparks '
    'have editable motion keys. Flight coordinates for this foundation are X -224 and Z 112.\n'
    'Camera 01 moves with the fallout. Camera 02 is fixed on the opening. Camera 03 shows the tower.\n')
check()
sc.frame_set(38)
for screen in D.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='VERTEX'
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=camera
camera.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'.blend',compress=True)
