"""Turn the baked station fixtures into a camera-cut Blender study.

Run via fares39_export.py. The finished .blend is fully self-contained.
"""
import json
import math
import os
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

base = Path(os.getenv('FARE39_OUT','/tmp/half_fare_39')).resolve()
stem = 'Station_Six_Fares_V39'
mode = sys.argv[sys.argv.index('--')+1]
data = json.loads((base/'study39.json').read_text())
if mode=='make':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(base/(stem+'.glb')))
scene = bpy.context.scene
items = bpy.data.objects
root = items['Station Six / passenger hardware']
frames = data['frames']
# All positions here are the same Y-up world coordinates as the game.
cuts = [
    (1, '01  Lost luggage', (-.47,1.58,6.425),(-2.71,1.395,6.10),1.86),
    (22,'02  Four B', (-1.458,1.54,6.11),(-2.755,1.43,6.1),.718),
    (46,'03  The red glove', (-2.125,1.42,6.088),(-2.84,1.393,6.1),.319),
    (78,'04  Night line', (-1.208,1.498,10.432),(-2.685,1.45,10.58),1.262),
    (121,'05  Three wheels', (1.287,1.512,8.169),(2.605,1.503,8.2),.461),
    (179,'06  Validation', (1.268,1.472,8.416),(2.632,1.369,8.228),.89),
    (213,'07  One fare', (2.099,1.113,8.209),(2.571,1.111,8.2),.195),
]


def zup(p):
    return Vector((p[0],-p[2],p[1]))


def place(name,dat,collection,pos,target):
    obj = items.new(name,dat)
    collection.objects.link(obj)
    obj.location = zup(pos)
    obj.rotation_euler = (zup(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj


def collection(name):
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    return group


def keys(ob,prop,values):
    # Keep the exact active section of each sample while dropping long runs
    # of constant values. A key on either side of an edge holds its timing.
    for i,value in enumerate(values):
        if i>0 and i<len(values)-1 and value==values[i-1]==values[i+1]:
            continue
        setattr(ob,prop,value)
        ob.keyframe_insert(prop,frame=i+1)


def animate():
    for name in data['movers']:
        node = items[name]
        track = [pose[name] for pose in frames]
        if name=='Validated fare':
            for child in node.children_recursive:
                keys(child,'hide_render',[not a['show'] for a in track])
                keys(child,'hide_viewport',[not a['show'] for a in track])
            keys(node,'scale',[(x,z,y) for x,y,z in (a['s'] for a in track)])
        if name in ('Punch head','Validated fare'):
            keys(node,'location',[tuple(zup(a['p'])) for a in track])
        else:
            node.rotation_mode = 'QUATERNION'
            keys(node,'rotation_quaternion',[(w,x,-z,y) for x,y,z,w in (a['q'] for a in track)])
    for name in data['lights']:
        emit = items[name].active_material.node_tree.nodes['Emission']
        emit.inputs['Strength'].default_value = 1.42
        keys(emit.inputs['Color'],'default_value',[(*a[name],1.) for a in frames])
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        nodes = mat.node_tree.nodes
        if mat.name=='Indirect light':
            nodes['Emission'].inputs['Strength'].default_value = 2.4
        # Restore the cloth fibres and scratches from the same colour map.
        if 'Principled BSDF' in nodes and 'Image Texture' in nodes:
            normal = nodes.new('ShaderNodeBump')
            normal.location=(-280,-480)
            normal.name='Worn surface'
            normal.inputs['Distance'].default_value=.0007 if mat.name=='Red wool' else .00026
            mat.node_tree.links.new(nodes['Image Texture'].outputs['Color'],normal.inputs['Height'])
            mat.node_tree.links.new(normal.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    for action in bpy.data.actions:
        for curve in action.fcurves:
            for k in curve.keyframe_points:
                k.interpolation='CONSTANT' if curve.data_path.startswith('hide_') else 'LINEAR'


def make():
    root['Source']='The Ebb Line / Half Fare / V39'
    root['Shots']='1 lockers · 22 hinge · 46 glove · 78 phone · 121 wheels · 179 punch · 213 receipt'
    scene.unit_settings.system='METRIC'
    scene.render.fps=24
    scene.frame_start=1
    scene.frame_end=len(frames)
    scene.render.resolution_x=1920
    scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.render.engine='CYCLES'
    scene.cycles.samples=36
    scene.cycles.max_bounces=5
    scene.cycles.use_denoising=True
    scene.world=bpy.data.worlds.new('Rain before dawn')
    scene.world.color=(.091,.124,.162)
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    for o in scene.objects:
        if o.type=='EMPTY':
            o.empty_display_size=.045
    animate()
    cams=collection('Shots')
    for f,name,pos,at,height in cuts:
        d=bpy.data.cameras.new(name)
        d.sensor_fit='VERTICAL'
        d.sensor_height=24
        d.lens=24*(zup(at)-zup(pos)).length/height
        d.clip_start=.01
        d.clip_end=50
        d.display_size=.052
        c=place(name,d,cams,pos,at)
        scene.timeline_markers.new(name,frame=f).camera=c
    lights=collection('Practical lights')
    for title,pos,aim,color,watts,width in [
        ('Ticket hall',(-1.36,2.49,6.84),(-2.88,1.44,6.1),(1,.65,.38),108,1.28),
        ('North glass',(-2.09,1.90,4.723),(-2.76,1.265,6.1),(.39,.82,1),42,.89),
        ('Locker bulb',(-2.727,1.609,6.07),(-2.91,1.348,6.13),(1,.79,.51),.75,.105),
        ('Wall sconce',(-1.528,2.406,9.986),(-2.673,1.42,10.61),(1,.68,.46),91,1.07),
        ('Receiver',(-2.313,1.681,11.291),(-2.71,1.376,10.6),(.23,.93,.97),29,.45),
        ('Press key',(1.631,2.148,7.56),(2.474,1.337,8.2),(1,.671,.402),54,.649),
        ('Press rim',(2.074,1.562,9.319),(2.588,1.472,8.2),(.33,.641,.98),56,.793),
        ('Tray',(2.229,.945,8.153),(2.585,1.114,8.205),(1,.682,.424),1.9,.21)
    ]:
        d=bpy.data.lights.new(title,'AREA')
        d.energy=watts
        d.color=color
        d.size=width
        d.shape='DISK'
        place(title,d,lights,pos,aim)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.overlay.show_overlays=False
                view.clip_start=.01
                view.shading.color_type='VERTEX'
                view.region_3d.view_perspective='CAMERA'
    scene.camera=items[cuts[0][1]]
    scene.frame_set(1)
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(stem+'.blend')),compress=True)


def check():
    meshes=[o for o in scene.objects if o.type=='MESH']
    assert len(meshes)==55
    assert sum(len(o.data.polygons) for o in meshes)==49354
    assert all(o.data.uv_layers for o in meshes)
    assert sum(bool(o.data.color_attributes) for o in meshes)>=22
    assert len(bpy.data.images)==data['nimages']
    assert all(i.packed_file for i in bpy.data.images)
    assert len(scene.timeline_markers)==len(cuts)
    for f,name,pos,at,height in cuts:
        scene.frame_set(f)
        assert scene.camera.name==name,(f,scene.camera.name)
        p=world_to_camera_view(scene,scene.camera,zup(at))
        assert abs(.5-p.x)<.001 and abs(.5-p.y)<.001 and p.z>0,(name,p)
    for frame in (1,25,32,47,87,100,129,132,152,170,191,194,200,210,251):
        scene.frame_set(frame)
        pose=frames[frame-1]
        for name in data['movers']:
            obj=items[name]
            assert (obj.location-zup(pose[name]['p'])).length<.0001,(frame,name,obj.location)
            x,y,z,w=pose[name]['q']
            assert abs(obj.rotation_quaternion.dot((w,x,-z,y))-1)<.0001,(frame,name)
        s=items['Validated fare']
        assert abs(s.scale.z-pose[s.name]['s'][1])<.0001
        assert all(child.hide_render!=pose[s.name]['show'] for child in s.children_recursive)
        for name in data['lights']:
            actual=items[name].active_material.node_tree.nodes['Emission'].inputs['Color'].default_value
            assert all(abs(v-w)<.0001 for v,w in zip(actual,pose[name])),(frame,name)
    print('Half Fare passed',len(meshes),'meshes',len(bpy.data.images),'packed maps',
          len(cuts),'cameras and 15 animation samples')


if mode=='make':
    make()
else:
    check()
