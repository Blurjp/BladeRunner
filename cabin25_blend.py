"""Assemble and check six vehicle interiors in Blender 4.3.2.
Use cabin25_export.py first. See cabin25_notes.md for complete commands.
"""
from pathlib import Path
import bpy, sys, math, argparse
from mathutils import Vector
cli=argparse.ArgumentParser()
cli.add_argument('--in-dir',default='/tmp/cabins25')
cli.add_argument('--out',default='/tmp/Cabins_V25.blend')
cli.add_argument('--check',action='store_true')
cli.add_argument('--render')
cli.add_argument('--width',type=int,default=960)
cli.add_argument('--samples',type=int,default=12)
cli.add_argument('--frame',type=int,default=1)
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
names=['Minnow','Claret','Kite','Ox','Lucent','Daybreak']
room_names=[f'{i+1:02d} / {name}' for i,name in enumerate(names)]
D=bpy.data
def check():
    sc=bpy.context.scene
    assert len(sc.timeline_markers)==6
    assert len([o for o in sc.objects if o.type=='CAMERA'])==6
    mesh=[o for o in sc.objects if o.type=='MESH']
    assert len(mesh)>90
    assert all(math.isfinite(v) for o in sc.objects for v in o.location)
    assert len([o for o in D.images if o.packed_file])>=25
    assert all(o.packed_file for o in D.images if o.type=='IMAGE' and o.source=='FILE')
    motion=[o for o in sc.objects if o.type=='EMPTY' and o.animation_data and o.animation_data.action]
    print('Actions on animated pivots',len(motion))
    assert len(motion)==19
    for i,name in enumerate(room_names):
        c=D.collections[name]
        assert len([o for o in c.all_objects if o.type=='LIGHT'])==8
        assert len([o for o in c.all_objects if o.type=='MESH'])>=10
        assert len([o for o in c.all_objects if o.type=='CAMERA'])==1
        assert len(c.children)==1 and len(c.children[0].objects)==4
        dials=[o for o in c.all_objects if o in motion]
        sc.frame_set(i*48+1)
        before=[o.matrix_basis.to_quaternion() for o in dials]
        sc.frame_set(i*48+36)
        assert any(abs(o.matrix_basis.to_quaternion().rotation_difference(q).angle)>.01 for o,q in zip(dials,before))
        for n in (1,24,48):
            sc.frame_set(i*48+n)
            assert sc.camera and sc.camera.name.startswith(name)
            assert abs(sc.camera.matrix_world.translation.x-i*32)<1.4
    sc.frame_set(1)
    print('Checked',len(mesh),'meshes,',sum(len(o.data.polygons) for o in mesh),'faces,',
          len([i for i in D.images if i.packed_file]),'packed images,',len(D.lights),'lights,',len(D.cameras),'cameras and',len(sc.timeline_markers),'cuts',flush=True)

def proof():
    sc=bpy.context.scene
    sc.frame_set(args.frame)
    sc.render.resolution_x=args.width;sc.render.resolution_y=round(args.width*9/16)
    sc.cycles.samples=args.samples
    sc.render.filepath=args.render
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=96
    bpy.ops.render.render(write_still=True)
if args.check:
    check()
    if args.render:proof()
    sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='The Ebb Line   /   South Port Fleet'
sc.render.engine='CYCLES'
sc.render.resolution_x=1920;sc.render.resolution_y=1080;sc.render.resolution_percentage=100
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.fps=24;sc.frame_start=1;sc.frame_end=288
sc.cycles.samples=64;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=2;sc.cycles.use_adaptive_sampling=False
sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
sc.cycles.sample_clamp_indirect=2.0;sc.cycles.use_light_tree=True
sc.view_settings.exposure=.38;sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=D.worlds.new('Port dawn');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.12,.16,.188,1.)
def local(x,y,z):
    return Vector((x,-z,y))
def area(parent,collection,name,position,dest,w,h,c,p):
    data=D.lights.new(name,'AREA');data.shape='RECTANGLE'
    data.energy=p;data.color=c;data.size=w;data.size_y=h
    lamp=D.objects.new(name,data);lamp.parent=parent;lamp.location=local(*position)
    lamp.rotation_euler=(local(*dest)-lamp.location).to_track_quat('-Z','Y').to_euler()
    collection.objects.link(lamp)
def camera(a,parent,c):
    label=room_names[a]+' / Track'
    cam=D.cameras.new(label);cam.lens=[18.9,18.9,18.7,18.8,18,18.7][a]
    cam.sensor_width=36;cam.clip_start=.023;cam.clip_end=23.0
    cam.dof.use_dof=True;cam.dof.aperture_fstop=5.6;cam.dof.aperture_blades=7
    obj=D.objects.new(label,cam);c.objects.link(obj);obj.parent=parent
    first=a*48+1
    angle=[-.15,.0,.26,-.26,-.16,.0][a]
    target=local(-angle*.98,[1.45,1.42,1.39,1.42,1.52,1.46][a],-3.65)
    for frame,z,y in [(first,4.38,1.56),(first+47,3.48,1.62)]:
        obj.location=local(angle,y,z)
        delta=target-obj.location
        obj.rotation_euler=delta.to_track_quat('-Z','Y').to_euler()
        obj.keyframe_insert(data_path='location',frame=frame)
        obj.keyframe_insert(data_path='rotation_euler',frame=frame)
        cam.dof.focus_distance=delta.length
        cam.dof.keyframe_insert(data_path='focus_distance',frame=frame)
    sc.timeline_markers.new(label,frame=first).camera=obj
    if a==0:sc.camera=obj
def finish(o):
    m=o.active_material
    if not m:return
    tree=m.node_tree
    emit=next((n for n in tree.nodes if n.type=='EMISSION'),None)
    diffuse=next((n for n in tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    tex=next((n for n in tree.nodes if n.type=='TEX_IMAGE'),None)
    if emit:
        backdrop='| View' in o.name
        emit.inputs['Strength'].default_value=1.45 if backdrop else 2.06 if tex else 3.39
        output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
        tree.links.new(emit.outputs['Emission'],output.inputs['Surface'])
        if backdrop:
            o.visible_shadow=False
            o.visible_diffuse=False
            o.visible_transmission=False
            o.visible_glossy=True
        elif not tex:o.name=o.name.split(' / ')[0]+' / Practicals'
    elif diffuse:
        if 'MeshStandardMaterial' in o.name:
            label='Brushed fittings' if diffuse.inputs['Metallic'].default_value>.46 else 'Lacquer' if diffuse.inputs['Roughness'].default_value<.35 else 'Upholstery' if tex else 'Paint'
            o.name=o.name.split(' / ')[0]+' / '+label
    if tex and tex.image and tex.image.name.startswith('Image_'):tex.image.name=o.name[:55]+' / Map'
    m.name=o.name[:53]+' / Finish'
    o.data.name=o.name[:56]+' / Surface'
def backing(anchor,group,a):
    # Removable photographic review cards. Never included in runtime or GLB.
    col=D.collections.new('Exterior / '+names[a])
    group.children.link(col)
    mat=D.materials.new('Background / '+names[a]);mat.use_nodes=True
    tree=mat.node_tree;tree.nodes.clear()
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=D.images.load(str(Path(__file__).resolve().parent/'visuals24'/f'{12+a}.jpg'))
    tex.image.pack();tex.location=(-400,0)
    emit=tree.nodes.new('ShaderNodeEmission')
    emit.inputs['Strength'].default_value=1.28;emit.location=(-50,0)
    out=tree.nodes.new('ShaderNodeOutputMaterial');out.location=(170,0)
    tree.links.new(tex.outputs[0],emit.inputs[0]);tree.links.new(emit.outputs[0],out.inputs[0])
    for i in range(4):
        mesh=D.meshes.new('Preview / '+str(i))
        vertices=[local(x,y,-10) for x,y in [(-10,-4.476),(10,-4.476),(10,6.774),(-10,6.774)]]
        mesh.from_pydata(vertices,[],[(0,1,2,3)])
        uv=mesh.uv_layers.new(name='Preview UV')
        for x,t in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):x.uv=(1-t[0] if i%2 else t[0],t[1])
        mesh.materials.append(mat)
        o=D.objects.new(names[a]+' / Preview-only exterior',mesh)
        o.parent=anchor;o.rotation_euler.z=i*math.pi/2
        o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
        col.objects.link(o)
def import_set(a):
    group=D.collections.new(room_names[a]);sc.collection.children.link(group)
    before=set(sc.objects)
    ret=bpy.ops.import_scene.gltf(filepath=str(Path(args.in_dir)/(str(a).zfill(2)+'.glb')),import_pack_images=True)
    assert 'FINISHED' in ret
    objs=[o for o in sc.objects if o not in before]
    anchor=next(o for o in objs if not o.parent and o.type=='EMPTY')
    anchor.location.x=a*32
    for o in objs:
        for old in list(o.users_collection):old.objects.unlink(o)
        group.objects.link(o)
        if o.type=='MESH':finish(o)
        if o.type=='LIGHT':
            o.data.energy*=411
            o.data.shadow_soft_size=.47
            o.name=names[a]+' / '+o.name
    w=[2.28,2.17,2.32,2.32,2.74,2.52][a]
    h=[2.84,2.86,2.76,2.88,3.56,3.12][a]
    key=[(1,.62,.41),(.99,.8,.57),(.63,.91,1),(1,.52,.31),(1,.56,.28),(.57,.84,1)][a]
    for s in [-1,1]:
        cool=(.39,.76,1) if a!=4 else (1,.65,.35)
        area(anchor,group,names[a]+(' / Port' if s<0 else ' / Starboard'),(s*(w-.37),2.04,-s*1.38),(0,.84,0),4.6,1.91,cool,[49,43,51,41,30,38][a])
    area(anchor,group,names[a]+' / Softbox',(-.44,h-.286,-.513),(0,.24,0),2.2,6.9,key,[62,67,69,56,54,56][a])
    for o in objs:
        if o.type!='EMPTY' or not o.animation_data or not o.animation_data.action:continue
        action=o.animation_data.action
        action.name=names[a]+' / '+o.parent.name
        for curve in action.fcurves:
            for keypt in curve.keyframe_points:
                keypt.co.x+=48*a
            curve.update()
    backing(anchor,group,a)
    camera(a,anchor,group)
for a in range(6):import_set(a)

sc.use_nodes=True
tree=sc.node_tree;tree.nodes.clear()
layers=tree.nodes.new('CompositorNodeRLayers')
glare=tree.nodes.new('CompositorNodeGlare')
glare.glare_type='FOG_GLOW';glare.quality='HIGH';glare.threshold=1.46;glare.size=7;glare.mix=-.44
output=tree.nodes.new('CompositorNodeComposite')
layers.location=(-420,0);output.location=(266,0)
sc.view_layers[0].use_pass_diffuse_color=True
sc.view_layers[0].use_pass_normal=True
guidePass=tree.nodes.new('CompositorNodeMixRGB');guidePass.blend_type='ADD';guidePass.inputs[0].default_value=.23
guidePass.location=(-914,-106);layers.location=(-1177,0)
sc.view_layers[0].use_pass_emit=True
edge=tree.nodes.new('CompositorNodeMixRGB');edge.blend_type='ADD';edge.inputs[0].default_value=.82
edge.location=(-711,-153)
tree.links.new(guidePass.outputs[0],edge.inputs[1]);tree.links.new(layers.outputs['Emit'],edge.inputs[2])
tree.links.new(layers.outputs['DiffCol'],guidePass.inputs[1]);tree.links.new(layers.outputs['Normal'],guidePass.inputs[2])
soft=tree.nodes.new('CompositorNodeBilateralblur');soft.location=(-510,-146)
soft.iterations=1;soft.sigma_color=.085;soft.sigma_space=.86
tree.links.new(layers.outputs[0],soft.inputs[0]);tree.links.new(edge.outputs[0],soft.inputs[1])
mix=tree.nodes.new('CompositorNodeMixRGB');mix.inputs[0].default_value=.74;mix.location=(-251,0)
tree.links.new(layers.outputs[0],mix.inputs[1]);tree.links.new(soft.outputs[0],mix.inputs[2])
tree.links.new(mix.outputs[0],glare.inputs[0]);tree.links.new(glare.outputs[0],output.inputs[0])
guide=D.texts.new('00 / Six cabins')
guide.write('THE EBB LINE    /    SOUTH PORT FLEET    /    25\n\n')
guide.write('Scrub the timeline for the six cabins. Each collection follows its own origin, thirty-two metres apart. Move its parent empty to reposition the whole interior. The materials group geometry by finish. Use linked selection in Edit Mode to move a single piece. Choose Rendered mode to see practical lighting.\n\n')
for n,label in enumerate(room_names):guide.write(f'{n*48+1:03d}    {label}\n')
guide.write('\nThis set study has six moving cameras. Hide the Exterior subcollections to remove the preview-only concept backdrops. Windows are open to the scene. The game adds its own cast, evidence, alarm lighting, interactions and exterior traffic.\n')
for s in bpy.context.screen.areas:
    if s.type=='VIEW_3D':
        sp=s.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
        sp.shading.color_type='TEXTURE';sp.clip_start=.012
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
check()
sc.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=args.out,compress=True)
if args.render:proof()
