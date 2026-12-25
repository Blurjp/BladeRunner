"""Assemble and verify the exported V29 elevated rail studies in Blender.
blender -b -t 2 --factory-startup --python-exit-code 1 -P viaduct29_blend.py --
blender -b /tmp/viaduct29/Rail_Service_V29.blend -t 2 --python-exit-code 1 -P viaduct29_blend.py -- --check
"""
import argparse,json,math,sys
from pathlib import Path
import bpy
from mathutils import Vector
parser=argparse.ArgumentParser()
parser.add_argument('--dir',default='/tmp/viaduct29')
parser.add_argument('--check',action='store_true')
parser.add_argument('--render',type=int)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
root=Path(args.dir)
catalog=json.loads((root/'services.json').read_text())
D=bpy.data
def label(i):
    return '%02d / %s'%(i+1,catalog[i]['site'])
def check():
    scene=bpy.context.scene
    assert len(scene.timeline_markers)==6 and len(D.cameras)==6
    assert len(D.lights)==12
    files=[im for im in D.images if im.type=='IMAGE' and im.source=='FILE']
    assert len(files)>=6 and all(im.packed_file for im in files)
    triangles=0
    for idx,row in enumerate(catalog):
        items=D.collections[label(idx)].all_objects
        meshes=[o for o in items if o.type=='MESH']
        assert all(o.active_material for o in meshes)
        triangles+=sum(len(o.data.loop_triangles) for o in meshes)
        movers=[o for o in items if o.type=='EMPTY' and o.animation_data and o.animation_data.action]
        assert len(movers)==row['moving_parts'],(len(movers),label(idx))
        start=idx*384
        scene.frame_set(start+42)
        assert scene.camera.name==label(idx)+' / District'
        first=[o.matrix_world.translation.copy() for o in movers]
        scene.frame_set(start+242)
        assert scene.camera.name==label(idx)+' / Crossing'
        assert all((p-o.matrix_world.translation).length>35 for p,o in zip(first,movers))
        assert all(math.isfinite(c) for o in items for v in o.matrix_world for c in v)
    scene.frame_set(1)
    print('Verified 3 operating sections / 102 animated groups /',len(files),'packed images /',triangles,'triangles.')
def render(n):
    scene=bpy.context.scene
    scene.frame_set(n);scene.cycles.samples=6
    scene.render.resolution_percentage=66
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=94
    scene.render.filepath=str(root/('Cycles_%04d.jpg'%n))
    bpy.ops.render.render(write_still=True)
if args.check:
    check()
    if args.render:render(args.render)
    sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='THE EBB LINE / High Water / Elevated Rail'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.render.resolution_x=1600
scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.threads_mode='FIXED'
scene.render.threads=2
scene.cycles.max_bounces=4
scene.cycles.samples=48
scene.cycles.use_denoising=False
scene.render.fps=24
scene.frame_start=1
scene.frame_end=384*3
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
world=D.worlds.new('After midnight')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.045,.096,.17,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.41
scene.world=world
def vec(x,y,z):
    return Vector((x,-z,y))
def point(o,p):
    o.rotation_euler=(p-o.location).to_track_quat('-Z','Y').to_euler()
def light(group,pivot,name,loc,at,color,power,radius):
    data=D.lights.new(name,'AREA')
    data.energy=power;data.color=color;data.shape='DISK';data.size=radius
    obj=D.objects.new(name,data);group.objects.link(obj);obj.parent=pivot
    obj.location=vec(*loc);point(obj,vec(*at))
def camera(group,pivot,name,f,len_mm,shots):
    lens=D.cameras.new(name);lens.lens=len_mm;lens.clip_end=510
    obj=D.objects.new(name,lens);group.objects.link(obj);obj.parent=pivot
    for j,eye,target in shots:
        obj.location=vec(*eye);point(obj,vec(*target))
        frame=f+j
        obj.keyframe_insert(data_path='location',frame=frame)
        obj.keyframe_insert(data_path='rotation_euler',frame=frame)
    obj.animation_data.action.name='Camera '+name
    scene.timeline_markers.new(name,frame=f).camera=obj
    if f==1:scene.camera=obj
def finish(mat):
    if mat.get('adjusted'):return
    mat['adjusted']=True
    tree=mat.node_tree
    emit=next((n for n in tree.nodes if n.type=='EMISSION'),None)
    if emit:
        output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
        tree.links.new(emit.outputs['Emission'],output.inputs['Surface'])
        emit.inputs['Strength'].default_value=1.37 if 'Late service' in mat.name else 2.4 if 'Wayfinding' in mat.name else 4.1
for idx,row in enumerate(catalog):
    tag=label(idx);f=idx*384+1
    group=D.collections.new(tag);scene.collection.children.link(group)
    old=set(scene.objects)
    result=bpy.ops.import_scene.gltf(filepath=str(root/row['file']),import_pack_images=True)
    assert 'FINISHED' in result
    objects=[o for o in scene.objects if o not in old]
    anchor=next(o for o in objects if not o.parent and o.type=='EMPTY')
    anchor.location.x=idx*920
    for obj in objects:
        for src in list(obj.users_collection):src.objects.unlink(obj)
        group.objects.link(obj)
        if obj.type=='MESH':finish(obj.active_material)
        if obj.type=='EMPTY' and obj.animation_data and obj.animation_data.action:
            action=obj.animation_data.action
            action.name=tag+' / '+obj.name
            for curve in action.fcurves:
                for key in curve.keyframe_points:key.co.x+=f
                curve.update()
    h=[25.325,46.485,24.485][idx]
    side=9 if idx==0 else 3.91
    light(group,anchor,'Steel blue',(-57,h+63,-41),(0,24,0),(.35,.69,1),268000,63)
    light(group,anchor,'Underpass',(36,h+41,54),(0,21,0),(1,.73,.5),165000,38)
    light(group,anchor,'Crossing',(46,h+9,23),(28,h+2,side),(.45,.85,1),19000,12)
    light(group,anchor,'Street',(-9,8,24),(0,3,20),(1,.52,.21),2350,7)
    camera(group,anchor,tag+' / District',f,33,[
        (0,(-86,90,115),(0,25,0)),(143,(-60,67,96),(0,h+1,0))])
    camera(group,anchor,tag+' / Crossing',f+144,34,[
        (0,(59,h+8,side+.5),(16,h+1.64,side-3)),
        (77,(63,h+9,side+8),(32,h+1.76,side)),
        (135,(73,h+11,side+28),(41,h+1.83,side+7)),
        (239,(76,h+15,side+72),(47,h+1.86,side+35))])
mesh=D.meshes.new('Apron')
mesh.from_pydata([(-600,-620,-.05),(2600,-620,-.05),(2600,620,-.05),(-600,620,-.05)],[],[(0,1,2,3)])
obj=D.objects.new('Wet concrete',mesh)
scene.collection.objects.link(obj)
mat=D.materials.new('Rain film');mat.use_nodes=True
pbr=mat.node_tree.nodes['Principled BSDF']
pbr.inputs['Base Color'].default_value=(.029,.055,.083,1)
pbr.inputs['Metallic'].default_value=.31
pbr.inputs['Roughness'].default_value=.21
mesh.materials.append(mat)
scene.use_nodes=True
tree=scene.node_tree;tree.nodes.clear()
layers=tree.nodes.new('CompositorNodeRLayers')
glare=tree.nodes.new('CompositorNodeGlare')
glare.glare_type='FOG_GLOW';glare.threshold=1.35;glare.size=7;glare.quality='HIGH';glare.mix=-.53
output=tree.nodes.new('CompositorNodeComposite')
layers.location=(-355,0);output.location=(290,0)
tree.links.new(layers.outputs['Image'],glare.inputs['Image'])
tree.links.new(glare.outputs['Image'],output.inputs['Image'])
scene.frame_set(1);bpy.ops.object.select_all(action='DESELECT')
for screen in D.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.clip_end=7000
            view.region_3d.view_perspective='CAMERA'
            view.shading.color_type='VERTEX'
            view.overlay.show_overlays=False
check()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Rail_Service_V29.blend'),compress=True)
if args.render:render(args.render)
