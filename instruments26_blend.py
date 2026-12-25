"""Package and reopen the six Working Machines from instruments26_export.py."""
import bpy
import math,sys,argparse
from pathlib import Path
from mathutils import Vector
parser=argparse.ArgumentParser()
parser.add_argument('--source',type=Path,default=Path('/tmp/instruments26'))
parser.add_argument('--dest',default='/tmp/Machines_V26.blend')
parser.add_argument('--check',action='store_true')
parser.add_argument('--proof')
opts=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
D=bpy.data
names=['Pier Six','Carillon','Glasshouse','Rooftop Kitchen','Juniper','Meridian']
def check():
    scene=bpy.context.scene
    assert len(scene.timeline_markers)==6 and len(D.cameras)==6
    assert all(t.packed_file for t in D.images if t.source=='FILE')
    assert all(math.isfinite(n) for o in scene.objects for n in o.location)
    count=0
    for j,n in enumerate(names):
        group=D.collections[n]
        channels=[o for o in group.objects if 'Channel_' in o.name]
        joint=[o for o in group.objects if o.type=='EMPTY' and o.animation_data and o.animation_data.action]
        count+=len(joint)
        assert len(channels)==3 and len(joint)>=5,(n,len(channels),len(joint))
        scene.frame_set(120*j+1)
        assert scene.camera.name.startswith(n)
        rest=[o.matrix_basis.to_quaternion() for o in channels]
        scene.frame_set(120*j+60)
        assert all(q.rotation_difference(o.matrix_basis.to_quaternion()).angle>.25 for q,o in zip(rest,channels))
    scene.frame_set(1)
    print('Checked',len(D.meshes),'meshes,',sum(len(m.polygons) for m in D.meshes),'faces,',count,'pivots,',sum(bool(t.packed_file) for t in D.images),'packed textures,',len(D.cameras),'cameras')
    if opts.proof:
        scene.frame_set(64)
        scene.cycles.samples=6
        scene.render.resolution_percentage=40
        scene.render.filepath=opts.proof;scene.render.image_settings.file_format='JPEG'
        scene.render.image_settings.quality=96
        bpy.ops.render.render(write_still=True)
if opts.check:
    check()
    sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='The Window Seat  /  Service machines'
scene.render.engine='CYCLES'
scene.render.resolution_x=1600;scene.render.resolution_y=1200;scene.render.resolution_percentage=100
scene.render.fps=24;scene.frame_start=1;scene.frame_end=720
scene.cycles.samples=32;scene.cycles.max_bounces=4;scene.cycles.use_denoising=False
scene.cycles.sample_clamp_indirect=3
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.world=D.worlds.new('Night lobby');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.042,.081,.102,1)
stand=D.materials.new('Black enamel')
stand.use_nodes=True
stand.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.028,.074,.078,1)
guide=D.texts.new('00 Read me')
guide.write('THE WINDOW SEAT    /    Working machines\\n\\nOne camera per station. Scrub five seconds at a time. These poses demonstrate the mechanism. The actual game code depends on witness testimony. The active trace, light-beam shader and electronic indicators are WebGL effects. Select a mesh, enter Edit Mode and use linked selection for individual fittings.\\n\\n')
for j,n in enumerate(names):
    stamp=120*j+1
    group=D.collections.new(n);scene.collection.children.link(group)
    before=set(scene.objects)
    ret=bpy.ops.import_scene.gltf(filepath=str(opts.source/f'{j:02d}.glb'),import_pack_images=True)
    assert 'FINISHED' in ret
    objects=[o for o in scene.objects if o not in before]
    anchor=next(o for o in objects if not o.parent and o.type=='EMPTY')
    anchor.location.x=3.1*j
    for o in objects:
        for c in list(o.users_collection):c.objects.unlink(o)
        group.objects.link(o)
        if o.animation_data and o.animation_data.action:
            act=o.animation_data.action
            act.name=n+' / '+o.name
            for c in act.fcurves:
                for pt in c.keyframe_points:pt.co.x+=stamp
                c.update()
    def add(obj):
        group.objects.link(obj)
        return obj
    def at(pos):return Vector(pos)+Vector((3.1*j,0,0))
    def aim(obj,pos,look=(0,0,.24)):
        obj.location=at(pos)
        obj.rotation_euler=(at(look)-obj.location).to_track_quat('-Z','Y').to_euler()
    for label,pos,power,color,size in [
        ('Key',(-.43,-.5,.85),14,(1,.74,.49),.62),
        ('Edge',(.67,.21,.85),18,(.52,.81,1),.77),
        ('Bounce',(.31,-.5,.24),4,(1,.94,.84),.69)]:
        data=D.lights.new(n+' / '+label,'AREA');data.energy=power;data.color=color;data.size=size
        aim(add(D.objects.new(data.name,data)),pos)
    mesh=D.meshes.new(n+' / Work surface')
    mesh.from_pydata([(-1,-.84,-.0001),(1,-.84,-.0001),(1,.9,-.0001),(-1,.9,-.0001)],[],[(0,1,2,3)])
    mesh.materials.append(stand)
    add(D.objects.new(mesh.name,mesh)).location=at((0,0,0))
    lens=D.cameras.new(n);lens.lens=44;lens.clip_start=.01
    camera=add(D.objects.new(n+' / Review',lens))
    height=[.268,.247,.222,.272,.273,.305][j]
    for f,dx in [(stamp,-.25),(stamp+119,.28)]:
        aim(camera,(dx,-1.36,height+.27),(0,0,height))
        camera.keyframe_insert(data_path='location',frame=f)
        camera.keyframe_insert(data_path='rotation_euler',frame=f)
    scene.timeline_markers.new(n,frame=stamp).camera=camera
    if j==0:scene.camera=camera
    guide.write(f'{stamp:03d}     {n}\\n')
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        p=a.spaces.active;p.region_3d.view_perspective='CAMERA';p.overlay.show_overlays=False
        p.shading.color_type='TEXTURE';p.clip_start=.013
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
check()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=opts.dest,compress=True)
