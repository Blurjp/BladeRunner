"""Assemble the three Room Tone exteriors in Blender 4.3 and validate the saved scene.
blender -b -t 2 --python-exit-code 1 -P skyline32_blend.py -- --dir /tmp/skyline32
"""
import argparse, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('--dir')
parser.add_argument('--fronts',action='store_true')
parser.add_argument('--check',action='store_true')
parser.add_argument('--render',type=int)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
venue=args.fronts
project='South_Port_Fronts_V32' if venue else 'South_Port_Skyline_V32'
directory=Path(args.dir or ('/tmp/fronts32' if venue else '/tmp/skyline32'))
catalog=json.loads((directory/(project+'.json')).read_text())
num=len(catalog)
assert num==(6 if venue else 3)
D=bpy.data

def label(entry):
    return '%02d / %s'%(entry['id'],entry['name'])

def check():
    scene=bpy.context.scene
    assert len(scene.timeline_markers)==num
    assert len(D.cameras)==num
    assert len(D.lights)==3*num
    packed=[im for im in D.images if im.type=='IMAGE' and im.source=='FILE']
    assert len(packed)==12 and all(im.packed_file for im in packed)
    parts=actions=triangles=0
    for row in catalog:
        tag=label(row)
        objects=D.collections[tag].all_objects
        first=1+96*row['index']
        scene.frame_set(first)
        assert scene.camera.name==tag
        moving=[o for o in objects if o.type=='EMPTY' and o.animation_data and o.animation_data.action]
        assert len(moving)==(0 if venue else 3 if row['id'] in (12,15) else 2)
        actions+=len(moving)
        before=[o.matrix_basis.copy() for o in moving]
        scene.frame_set(first+48)
        assert all(o.matrix_basis!=m for o,m in zip(moving,before))
        meshes=[o for o in objects if o.type=='MESH']
        assert len(meshes)==row['calls']
        parts+=len(meshes)
        faces=sum(len(o.data.loop_triangles) for o in meshes)
        assert faces==row['triangles'],(tag,faces,row['triangles'])
        triangles+=faces
        assert all(math.isfinite(x) for o in objects for v in o.matrix_world for x in v)
        assert all(o.active_material for o in meshes)
    scene.frame_set(1)
    print('VERIFIED',parts,'mesh batches,',triangles,'triangles,',actions,'mechanisms,',len(packed),'packed maps.',flush=True)

def render(index):
    scene=bpy.context.scene
    scene.frame_set(96*(index-1)+30)
    scene.cycles.samples=5
    scene.render.resolution_percentage=50
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=95
    scene.render.filepath=str(directory/('Cycles_%02d.jpg'%index))
    bpy.ops.render.render(write_still=True)

if args.check:
    check()
    if args.render:render(args.render)
    sys.exit(0)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='THE EBB LINE   /   South Port   /   '+('The Short Count' if venue else 'Room Tone')
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.render.resolution_x=1120
scene.render.resolution_y=1400
scene.render.resolution_percentage=100
scene.render.fps=24
scene.render.threads_mode='FIXED'
scene.render.threads=2
scene.frame_start=1
scene.frame_end=96*num
scene.cycles.max_bounces=4
scene.cycles.samples=48
scene.cycles.use_denoising=False
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
world=D.worlds.new('Night air')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.092,.18,.255,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.56
scene.world=world

def local(x,y,z):
    return Vector((x,-z,y))

def point(obj,target):
    obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler()

def light(group,anchor,name,loc,target,color,power,size):
    data=D.lights.new(name,'AREA')
    data.energy=power
    data.color=color
    data.shape='DISK'
    data.size=size
    lamp=D.objects.new(name,data)
    group.objects.link(lamp)
    lamp.parent=anchor
    lamp.location=local(*loc)
    point(lamp,local(*target))

def camera(group,anchor,row):
    tag=label(row)
    data=D.cameras.new(tag)
    data.lens=47
    data.sensor_fit='VERTICAL'
    data.sensor_height=31
    data.clip_end=568
    obj=D.objects.new(tag,data)
    group.objects.link(obj)
    obj.parent=anchor
    h=row['height']
    sign=(-1 if row['id']%2==0 else 1)
    start=1+96*row['index']
    for frame,a,factor in [(start,.43,1.05),(start+95,.68,1.0)]:
        radius=max(164 if venue else 142,1.61*h+29 if venue else 1.54*h+29)*factor
        obj.location=local(sign*radius*math.sin(a),.59*h+radius*.37,radius*math.cos(a))
        point(obj,local(0,.46*h,0))
        obj.keyframe_insert(data_path='location',frame=frame)
        obj.keyframe_insert(data_path='rotation_euler',frame=frame)
    obj.animation_data.action.name='Survey '+tag
    scene.timeline_markers.new(tag,frame=start).camera=obj
    if start==1:scene.camera=obj

def finish(obj):
    mat=obj.active_material
    if mat.get('lamp_adjusted'):return
    mat['lamp_adjusted']=True
    tree=mat.node_tree
    emit=next((n for n in tree.nodes if n.type=='EMISSION'),None)
    if emit:
        output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
        tree.links.new(emit.outputs['Emission'],output.inputs['Surface'])
        emit.inputs['Strength'].default_value=2.1 if any(t in mat.name for t in ['Wayfinding','Window light','Facade']) else 4.1

def import_site(row):
    tag=label(row)
    idx=row['index']
    group=D.collections.new(tag)
    scene.collection.children.link(group)
    prior=set(scene.objects)
    result=bpy.ops.import_scene.gltf(filepath=str(directory/row['file']),import_pack_images=True)
    assert 'FINISHED' in result
    objects=[o for o in scene.objects if o not in prior]
    anchor=next(o for o in objects if not o.parent and o.type=='EMPTY')
    anchor.location.x=(idx%6)*435
    anchor.location.y=(idx//6)*435
    for obj in objects:
        for source in list(obj.users_collection):source.objects.unlink(obj)
        group.objects.link(obj)
        if obj.type=='MESH':finish(obj)
        if obj.type=='EMPTY' and obj.animation_data and obj.animation_data.action:
            action=obj.animation_data.action
            action.name=tag+' / '+obj.name
            for curve in action.fcurves:
                for key in curve.keyframe_points:
                    key.co.x+=96*idx
                curve.update()
    h=row['height']
    focus=(0,h*.52,0)
    light(group,anchor,'Rain',(-65,h*.86,-47),focus,(.38,.71,1),212000,52)
    light(group,anchor,'Last light',(55,h*.69,32),focus,(1,.65,.38),116000,27)
    light(group,anchor,'Apron',(-16,5.1,31),(0,4,18),(.64,.86,1),3600,8)
    camera(group,anchor,row)

for row in catalog:import_site(row)

# A shared reflective apron is only used for the Blender preview.
mesh=D.meshes.new('Wet concrete')
mesh.from_pydata([(-520,-560,-.05),(2700,-560,-.05),(2700,1400,-.05),(-520,1400,-.05)],[],[(0,1,2,3)])
base=D.objects.new('Wet concrete',mesh)
scene.collection.objects.link(base)
mat=D.materials.new('Rain film')
mat.use_nodes=True
shader=mat.node_tree.nodes['Principled BSDF']
shader.inputs['Base Color'].default_value=(.029,.055,.083,1)
shader.inputs['Metallic'].default_value=.28
shader.inputs['Roughness'].default_value=.23
mesh.materials.append(mat)
scene.use_nodes=True
tree=scene.node_tree
tree.nodes.clear()
layers=tree.nodes.new('CompositorNodeRLayers')
glare=tree.nodes.new('CompositorNodeGlare')
glare.glare_type='FOG_GLOW'
glare.threshold=1.31
glare.size=7
glare.quality='HIGH'
glare.mix=-.39
output=tree.nodes.new('CompositorNodeComposite')
layers.location=(-355,0)
output.location=(290,0)
tree.links.new(layers.outputs['Image'],glare.inputs['Image'])
tree.links.new(glare.outputs['Image'],output.inputs['Image'])
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
for screen in D.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.clip_end=7000
            space.region_3d.view_perspective='CAMERA'
            space.shading.color_type='VERTEX'
            space.overlay.show_overlays=False
check()
bpy.ops.wm.save_as_mainfile(filepath=str(directory/(project+'.blend')),compress=True)
if args.render:render(args.render)
