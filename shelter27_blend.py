"""Assemble and check six animated street shelters in Blender 4.3.2.
Use shelter27_export.py first. See shelter27_notes.md for complete commands.
"""
from pathlib import Path
import bpy, sys, math, argparse
from mathutils import Vector
cli=argparse.ArgumentParser()
cli.add_argument('--in-dir',default='/tmp/shelter27')
cli.add_argument('--out',default='/tmp/shelter27/Weather_Stops_V27.blend')
cli.add_argument('--check',action='store_true')
cli.add_argument('--render')
cli.add_argument('--width',type=int,default=960)
cli.add_argument('--samples',type=int,default=12)
cli.add_argument('--frame',type=int,default=1)
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
names=['Pier Six','Carillon','Glasshouse','Rooftop','Juniper','Meridian']
room_names=[f'{i+1:02d} / {name}' for i,name in enumerate(names)]
D=bpy.data
def check():
    sc=bpy.context.scene
    assert len(sc.timeline_markers)==6
    assert len([o for o in sc.objects if o.type=='CAMERA'])==6
    mesh=[o for o in sc.objects if o.type=='MESH']
    assert len(mesh)==66
    assert all(math.isfinite(v) for o in sc.objects for v in o.location)
    assert len([o for o in D.images if o.packed_file])>=12
    assert all(o.packed_file for o in D.images if o.type=='IMAGE' and o.source=='FILE')
    motion=[o for o in sc.objects if o.type=='EMPTY' and o.animation_data and o.animation_data.action]
    print('Actions on animated pivots',len(motion))
    assert len(motion)==24
    for i,name in enumerate(room_names):
        c=D.collections[name]
        assert len([o for o in c.all_objects if o.type=='LIGHT'])==5
        assert len([o for o in c.all_objects if o.type=='MESH'])==11
        assert len([o for o in c.all_objects if o.type=='CAMERA'])==1
        assert len(c.children)==0
        dials=[o for o in c.all_objects if o in motion]
        assert len(dials)==4
        sc.frame_set(i*96+1)
        before=[o.matrix_basis.copy() for o in dials]
        changed=set()
        for n in (1,24,65,73,96):
            sc.frame_set(i*96+n)
            for o,old in zip(dials,before):
                if any(abs(a-b)>.004 for ra,rb in zip(o.matrix_basis,old) for a,b in zip(ra,rb)):
                    changed.add(o)
            assert sc.camera and sc.camera.name.startswith(name)
            assert abs(sc.camera.matrix_world.translation.x-i*32)<5.1
        assert changed==set(dials)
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
sc.name='The Ebb Line   /   Rain Check'
sc.render.engine='CYCLES'
sc.render.resolution_x=1920;sc.render.resolution_y=1080;sc.render.resolution_percentage=100
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.fps=24;sc.frame_start=1;sc.frame_end=576
sc.cycles.samples=64;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=2;sc.cycles.use_adaptive_sampling=False
sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
sc.cycles.sample_clamp_indirect=2.0;sc.cycles.use_light_tree=True
sc.view_settings.exposure=.38;sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=D.worlds.new('Port dawn');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.032,.052,.072,1.)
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
    cam=D.cameras.new(label);cam.lens=33.4
    cam.sensor_width=36;cam.clip_start=.023;cam.clip_end=20.0
    cam.dof.use_dof=True;cam.dof.aperture_fstop=5.6;cam.dof.aperture_blades=7
    obj=D.objects.new(label,cam);c.objects.link(obj);obj.parent=parent
    first=a*96+1
    sign=-1 if a%2 else 1
    target=local(sign*.27,1.93,0)
    for frame,x,z,y in [(first,sign*3.7,11.77,2.44),(first+95,-sign*.87,8.52,1.67)]:
        obj.location=local(x,y,z)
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
        backdrop='Outer districts' in o.name or 'Rain at the loop' in o.name
        emit.inputs['Strength'].default_value=2.63 if tex else 4.31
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
            o.data.energy*=118
            o.data.shadow_soft_size=.47
            o.name=names[a]+' / '+o.name
    # A separate ground reflector belongs only to the Blender look-development turn.
    floor=D.meshes.new(names[a]+' / Pier')
    floor.from_pydata([(-15,-18,-.002),(15,-18,-.002),(15,18,-.002),(-15,18,-.002)],[],[(0,1,2,3)])
    base=D.objects.new(names[a]+' / Rain apron',floor)
    base.parent=anchor;group.objects.link(base)
    mat=D.materials.new(names[a]+' / Wet stone');mat.use_nodes=True
    bs=mat.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(.03,.052,.069,1)
    bs.inputs['Roughness'].default_value=.185
    bs.inputs['Metallic'].default_value=.34
    nodes=mat.node_tree.nodes
    noise=nodes.new('ShaderNodeTexNoise');noise.location=(-520,-260)
    noise.inputs['Scale'].default_value=97;noise.inputs['Detail'].default_value=5
    bump=nodes.new('ShaderNodeBump');bump.location=(-285,-260)
    bump.inputs['Strength'].default_value=.096;bump.inputs['Distance'].default_value=.016
    mat.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    mat.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    floor.materials.append(mat)
    key=[(1,.53,.26),(1,.81,.36),(.5,1,.82),(1,.45,.32),(.85,1,.47),(.84,.52,1)][a]
    area(anchor,group,names[a]+' / Platform',(-3.3,6.5,5.1),(0,1,0),7.1,3.21,(.63,.8,1),538)
    area(anchor,group,names[a]+' / Signal',(-5.9,3.36,1.9),(-4,1.4,.13),1.7,1.8,key,132)
    area(anchor,group,names[a]+' / Cross street',(4.5,5.52,-2.1),(3.5,1,0),4.2,3.18,(.32,.71,1),671)
    for o in objs:
        if o.type!='EMPTY' or not o.animation_data or not o.animation_data.action:continue
        action=o.animation_data.action
        action.name=o.name+' / Four second check'
        for curve in action.fcurves:
            for keypt in curve.keyframe_points:
                keypt.co.x+=96*a
            curve.update()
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
guide=D.texts.new('00 / Night service')
guide.write('THE EBB LINE    /    RAIN CHECK    /    27\n\n')
guide.write('Each four-second camera move follows a weather station through its instrument check. Scrub or press Space in the timeline. Use Rendered mode for the enamel, reflected lights and damp pavement. Each stop has its own parent and camera. The layers for the wet apron and the three area lights are unique to this study.\n\n')
for n,label in enumerate(room_names):guide.write(f'{n*96+1:03d}    {label}\n')
guide.write('\nThe pulse comes from a rotating reflector. The gauge has a real pointer and turning cups. The call button has 27 mm of travel. The game controls these parts interactively. The GLBs carry the four-second inspection motion.\n')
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
