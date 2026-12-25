"""Blender 4.3 • South Port cast stage.
Build from the six GLBs and Higgsfield maps stored beside this script.
blender -b -t 4 --factory-startup --python-exit-code 1 -P cast_stage17.py -- --out /tmp/Cast.blend
blender -b -t 4 --factory-startup --python-exit-code 1 -P cast_stage17.py -- --check /tmp/Cast.blend
"""
import argparse, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--out',default='/mnt/data/South_Port_Cast_V17.blend')
args.add_argument('--check')
args.add_argument('--preview')
args.add_argument('--width',type=int,default=1080)
args.add_argument('--samples',type=int,default=72)
args.add_argument('--camera',type=int,default=0)
opts = args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
B = bpy.data
PI = math.pi
CAST = ['Lev','Jett','Eli','Mara','Rowan','Vale']
BEATS = [('Idle',1,72,1),('Walk',73,72,3),('Run',145,72,4),('Talk',217,96,2),('Idle',313,48,1)]

def collection(name,parent=None):
    c = B.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c

def object_in(col,name,data,point):
    obj = B.objects.new(name,data)
    col.objects.link(obj)
    obj.location = point
    return obj

def point_at(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

def surface(name,color,metal=0.0,rough=.42,energy=0):
    m=B.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if energy:
        bs.inputs['Emission Color'].default_value=(*color,1)
        bs.inputs['Emission Strength'].default_value=energy
        m.cycles.emission_sampling='NONE'
    return m

def plate(number,back=False):
    im=B.images.load(str(HERE/'maps'/f'{number}.jpg'),check_existing=True)
    im.name='Higgsfield • '+('92   Dock doors' if back else '93   Worn plate')
    im.pack()
    m=surface(im.name,(.1,.13,.16),.44,.33)
    n=m.node_tree.nodes;link=m.node_tree.links.new
    tex=n.new('ShaderNodeTexImage');tex.image=im;tex.location=(-740,190)
    bs=n.get('Principled BSDF')
    if back:
        em=n.new('ShaderNodeEmission');em.location=(-80,100)
        link(tex.outputs['Color'],em.inputs['Color']);em.inputs['Strength'].default_value=.86
        link(em.outputs['Emission'],n.get('Material Output').inputs['Surface'])
        n.remove(bs);m.cycles.emission_sampling='NONE'
    else:
        link(tex.outputs['Color'],bs.inputs['Base Color'])
        ramp=n.new('ShaderNodeValToRGB');ramp.location=(-380,-155)
        ramp.color_ramp.elements[0].color=(.23,.23,.23,1)
        ramp.color_ramp.elements[1].position=.13
        ramp.color_ramp.elements[1].color=(.49,.49,.49,1)
        link(tex.outputs['Color'],ramp.inputs['Fac']);link(ramp.outputs[0],bs.inputs['Roughness'])
        bump=n.new('ShaderNodeBump');bump.location=(-265,-455)
        bump.inputs['Strength'].default_value=.22
        bump.inputs['Distance'].default_value=.014
        link(tex.outputs['Color'],bump.inputs['Height']);link(bump.outputs['Normal'],bs.inputs['Normal'])
    n.active=tex
    return m

def plane(name,verts,mat,repeat=1):
    mesh=B.meshes.new(name)
    mesh.from_pydata(verts,[],[(0,1,2,3)]);mesh.update()
    uv=mesh.uv_layers.new(name='Dock plate')
    for d,xy in zip(uv.data,[(0,0),(repeat,0),(repeat,repeat),(0,repeat)]):d.uv=xy
    obj=object_in(dock,name,mesh,(0,0,0))
    mesh.materials.append(mat)
    return obj

def box(name,p,size,mat,edge=0):
    key=(*size,mat.name)
    if key not in blocks:
        x,y,z=(v*.5 for v in size)
        mesh=B.meshes.new(name)
        mesh.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),
                          (-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[],
                         [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
        mesh.update();mesh.materials.append(mat)
        blocks[key]=mesh
    o=object_in(dock,name,blocks[key],p)
    if edge:
        bevel=o.modifiers.new('Rolled edge','BEVEL');bevel.width=edge;bevel.segments=3
    return o

def text(name,p,size,color):
    data=B.curves.new(name,'FONT')
    data.body=name;data.align_x='CENTER';data.align_y='CENTER'
    data.size=size;data.space_character=1.21;data.extrude=.0008
    data.materials.append(color)
    obj=object_in(dock,name,data,p)
    obj.rotation_euler.x=PI/2
    return obj

def area(name,source,target,color,power,width,height):
    data=B.lights.new(name,'AREA');data.energy=power;data.color=color
    data.shape='RECTANGLE';data.size=width;data.size_y=height
    light=object_in(lights,name,data,source);point_at(light,target)
    return light

def camera(name,source,target,lens,aperture):
    data=B.cameras.new(name)
    data.lens=lens;data.sensor_fit='HORIZONTAL';data.clip_start=.04;data.clip_end=80
    data.passepartout_alpha=1;data.display_size=.17
    data.dof.use_dof=True;data.dof.aperture_fstop=aperture;data.dof.aperture_blades=9
    data.dof.focus_distance=(Vector(source)-Vector(target)).length
    cam=object_in(cameras,name,data,source);point_at(cam,target)
    return cam

def make_dock():
    floor=plate(93);background=plate(92,True)
    steel=surface('Gunmetal',(.075,.093,.121),.84,.33)
    dark=surface('Recess',(.008,.015,.023),.31,.49)
    hazard=surface('Safety paint',(.45,.206,.056),.25,.48)
    amber=surface('Sodium lamps',(1,.36,.088),0,.32,5.4)
    ice=surface('Cool fluorescent',(.25,.82,1),0,.32,4.2)
    white=surface('Bone white',(.86,.79,.64),.28,.46,.44)
    platewall=plane('Harbour view  /  92',[(-7.43,5.5,-.67),(7.43,5.5,-.67),
                                      (7.43,5.5,5.65),(-7.43,5.5,5.65)],background)
    platewall.visible_shadow=False
    plane('Dock floor  /  93',[(-9,-10,0),(9,-10,0),(9,8,0),(-9,8,0)],floor,6)
    box('Header',(0,2.31,3.14),(10.3,.47,.38),steel,.034)
    box('Channel',(0,2.054,3.07),(9.8,.055,.093),dark,.009)
    for x in (-3.52,0,3.52):
        box('Overhead strip',(x,2.016,3.07),(2.46,.023,.036),amber if x<0 else ice,.006)
    for side in (-1,1):
        x=4.26*side
        box('Dock upright',(x,1.95,1.64),(.47,.67,3.32),steel,.041)
        box('Inner channel',(x,1.604,1.6),(.26,.065,2.78),dark,.015)
        for dx in (-.05,.05):
            box('Lamp',(x+dx,1.551,1.65),(.025,.03,2.35),amber if side<0 else ice,.009)
        for z in (.17,.56,2.74,2.98):
            box('Collar',(x,1.914,z),(.55,.85,.084),steel,.012)
        for dx in (.275,.362):
            box('Protective conduit',(x+side*dx,1.68,1.58),(.064,.083,3.1),dark,.025)
        box('Cable trench',(3.84*side,0,.011),(.31,9.7,.022),dark)
        for i in range(69):
            box('Trench grate',(3.84*side,-3.8+i*.12,.024),(.29,.064,.024),steel)
        box('Deck marker',(3.57*side,0,.002),(.026,8,.004),hazard)
    for i in range(-9,10):
        box('Dock guide',(i*.477,1.822,.003),(.26,.028,.006),hazard)
    # The cast marks sit along the camera side of the floor.
    for i,key in enumerate(CAST):
        x,y=placement(i)
        name='Dr. Rowan' if key=='Rowan' else key
        for side in (-1,1):
            box('Floor tick',(x+side*.411,y-.414,.002),(.084,.011,.004),hazard)
            box('Floor tick',(x+side*.452,y-.376,.002),(.011,.09,.004),hazard)
        box('Slate  /  '+name,(x,y-.635,.049),(.546,.076,.098),steel,.01)
        box('Inlay',(x,y-.674,.052),(.513,.007,.073),dark)
        box('ID strip',(x-.223,y-.679,.052),(.012,.004,.046),amber if i<3 else ice)
        text(name.upper(),(x,y-.679,.053),.044,white)
    for x in (-2.85,2.85):
        box('Hoist housing',(x,3.25,2.87),(.75,.381,.244),dark,.023)
        for dx in (-.24,.24):
            box('Fastening',(x+dx,3.05,2.87),(.031,.02,.134),steel,.004)
        text('P  /  09' if x<0 else 'BAY  03',(x,3.042,2.87),.091,white)
    area('Key  /  sodium',(-3.58,-3.23,3.71),(-1,0,1.13),(1,.68,.42),330,4,2.1)
    area('Aperture  /  cool',(3.87,-2.17,2.94),(1.65,.4,1.19),(.49,.72,1),295,3.61,1.59)
    area('Door  /  rim',(1.05,3,3.3),(0,0,1.19),(.26,.72,1),605,5.92,1.64)
    area('Dock  /  edge',(-4.85,1.17,2),(-1.4,0,1.18),(1,.34,.12),210,.46,2.41)
    area('Faces  /  bounce',(.42,-3,1.61),(0,.31,1.49),(1,.83,.76),105,6.24,.95)
    scene.camera=camera('00   /   Ensemble',(0,-7.85,1.38),(0,0,1.12),39.5,6.3)
    for i,key in enumerate(CAST):
        x,y=placement(i)
        camera(f'{i+1:02d}   /   {key}',(x+.15*(-1 if i%2 else 1),y-2.18,1.57),
               (x,y-.072,1.6),54,4.4)
    camera('07   /   Three-quarter study',(-3.95,-4.17,1.23),(-.69,0,1.17),53,3.5)

def placement(i):
    return (i-2.5)*1.126,.066*(i-2.5)**2


def schedule(rig,name):
    ad=rig.animation_data
    sources={track.name:track.strips[0].action for track in ad.nla_tracks}
    assert set(sources)=={'Idle','Walk','Run','Talk'},(name,sources.keys())
    ad.action=None
    for track in list(ad.nla_tracks):
        ad.nla_tracks.remove(track)
    for key,action in sources.items():
        action.name=f'{name}  /  {key}'
        action.use_fake_user=True
    for n,(key,frame,duration,cycles) in enumerate(BEATS):
        track=ad.nla_tracks.new()
        track.name=f'{n+1:02d}   {key}'
        action=sources[key]
        strip=track.strips.new(key,frame,action)
        strip.name=f'{name}   /   {key}'
        first,last=action.frame_range
        scale=duration/(cycles*(last-first))
        strip.scale=scale
        strip.repeat=cycles*(1+(6 if n<4 else 0)/duration)
        strip.blend_type='REPLACE'
        strip.extrapolation='NOTHING'
        if n>0:strip.blend_in=6
    rig['Cast member']=name
    rig['Motion source']='Original V17 GLB clips • see the five NLA tracks'

def expression(mesh,i):
    key=mesh.data.shape_keys
    assert key and all(v in key.key_blocks for v in ('JawOpen','Blink','BrowRaise','Smile'))
    def setkey(name,frame,value):
        k=key.key_blocks[name];k.value=value;k.keyframe_insert('value',frame=frame,group=name)
    for f in (1,360):
        for name in ('Blink','JawOpen','BrowRaise','Smile'):setkey(name,f,0)
    for start in (26,92,175,248,316):
        f=start+(i*17+start)%24
        for delta,k in [(0,0),(2,.97),(5,0)]:setkey('Blink',f+delta,k)
    for f in range(214,318,2):
        phase=(f-218-i*5)*.5
        open_=max(0,.37+.21*math.sin(phase)+.22*math.cos(phase*1.56))
        weight=min(1,max(0,(f-218)/7),max(0,(312-f)/8))
        setkey('JawOpen',f,weight*open_)
        if f%6==0:
            setkey('BrowRaise',f,weight*(.13+.46*open_))
            setkey('Smile',f,weight*(.082+.084*math.sin(phase*.23)))
    key.animation_data.action.name=f'{CAST[i]}  /  Face study'
    for fc in key.animation_data.action.fcurves:
        for pt in fc.keyframe_points:
            pt.handle_left_type='AUTO_CLAMPED';pt.handle_right_type='AUTO_CLAMPED'

def weather(body):
    # Preserve the imported UV bakes. A rest-space height mask keeps the
    # procedural rain finish off the head through animation and dialogue.
    mat=body.active_material
    n=mat.node_tree.nodes;link=mat.node_tree.links.new
    bs=n.get('Principled BSDF')
    color=bs.inputs['Base Color'].links[0].from_socket
    rough=bs.inputs['Roughness'].links[0].from_socket
    tex=n.new('ShaderNodeTexCoord');tex.location=(-1720,1370)
    xyz=n.new('ShaderNodeSeparateXYZ');xyz.location=(-1480,1620)
    link(tex.outputs['Generated'],xyz.inputs[0])
    mask=n.new('ShaderNodeValToRGB');mask.location=(-1230,1670);mask.label='Wardrobe mask'
    ramp=mask.color_ramp
    ramp.elements[0].position=.145;ramp.elements[1].position=.245
    ramp.elements.new(.715).color=(1,1,1,1)
    ramp.elements.new(.78).color=(0,0,0,1)
    link(xyz.outputs['Z'],mask.inputs['Fac'])
    scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.location=(-1450,1280)
    link(tex.outputs['Generated'],scale.inputs[0]);scale.inputs[1].default_value=(1.68,1.14,4.61)
    for j,number in enumerate((94,95)):
        im=B.images.get('Higgsfield • '+str(number))
        if not im:
            im=B.images.load(str(HERE/'maps'/f'{number}.jpg'))
            im.name='Higgsfield • '+str(number);im.pack()
        image=n.new('ShaderNodeTexImage');image.location=(-1180,1280-320*j)
        image.image=im;image.projection='BOX';image.projection_blend=.3
        link(scale.outputs[0],image.inputs['Vector'])
        gain=n.new('ShaderNodeMath');gain.operation='MULTIPLY';gain.location=(-810,1410-j*240)
        link(mask.outputs['Color'],gain.inputs[0]);gain.inputs[1].default_value=.19 if j else .35
        mix=n.new('ShaderNodeMixRGB');mix.location=(-475,1430-j*237)
        mix.blend_type='MULTIPLY' if j else 'SUBTRACT'
        mix.label='Leather patina' if j else 'Raindrop highlights'
        link(gain.outputs[0],mix.inputs[0])
        link(color if j else rough,mix.inputs[1]);link(image.outputs['Color'],mix.inputs[2])
        if j:link(mix.outputs[0],bs.inputs['Base Color'])
        else:
            limit=n.new('ShaderNodeMath');limit.location=(-195,1350);limit.operation='MAXIMUM'
            limit.inputs[1].default_value=.19;link(mix.outputs[0],limit.inputs[0])
            link(limit.outputs[0],bs.inputs['Roughness'])
    n.active=color.node

def import_cast():
    for i,name in enumerate(CAST):
        c=collection(f'{i+1:02d}  /  {name}',ensemble)
        old=set(B.objects);images=set(B.images)
        bpy.ops.import_scene.gltf(filepath=str(HERE/(name+'.glb')),import_pack_images=True)
        added=set(B.objects)-old
        rig=next(o for o in added if o.type=='ARMATURE')
        body=next(o for o in added if o.type=='MESH' and o.data.shape_keys)
        for o in added:
            if o not in (body,rig):
                B.objects.remove(o,do_unlink=True)
                continue
            for oldcol in list(o.users_collection):oldcol.objects.unlink(o)
            c.objects.link(o)
        for im in set(B.images)-images:
            im.name=name+'  /  '+im.name.split('.')[0]
            if im.source=='FILE' and not im.packed_file:im.pack()
        rig.name='Rig  /  '+name;rig.data.name=rig.name
        rig.data.display_type='STICK'
        body.name='Wardrobe  /  '+name
        x,y=placement(i)
        rig.location=(x,y,.002);rig.rotation_mode='XYZ';rig.rotation_euler.z=-.052*(i-2.5)
        schedule(rig,name)
        expression(body,i)
        weather(body)

def build():
    global scene,ensemble,dock,lights,cameras,blocks
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene;scene.name='South Port   /   Cast rehearsal'
    scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=144
    scene.cycles.use_denoising=False;scene.cycles.max_bounces=4
    scene.render.resolution_x=2400;scene.render.resolution_y=1050
    scene.render.resolution_percentage=100;scene.render.fps=24
    scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2
    scene.cycles.sample_clamp_indirect=1.6
    scene.cycles.adaptive_threshold=.021
    scene.unit_settings.system='METRIC'
    scene.frame_start=1;scene.frame_end=360
    world=B.worlds.new('After midnight')
    scene.world=world;world.use_nodes=True
    sky=world.node_tree.nodes['Background']
    sky.inputs['Color'].default_value=(.086,.141,.223,1)
    sky.inputs['Strength'].default_value=.38
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    ensemble=collection('01   /   Cast')
    dock=collection('02   /   South Port')
    lights=collection('03   /   Lighting')
    cameras=collection('04   /   Cameras')
    blocks={}
    import_cast()
    make_dock()
    for n,(name,start,_,_) in enumerate(BEATS):
        scene.timeline_markers.new(f'{n+1:02d}  /  {name}',frame=start)
    notes=B.texts.new('READ ME  /  South Port')
    notes.write("""THE EBB LINE    /    SOUTH PORT    /    CHARACTER STUDIES

Play the timeline at 24 fps. The five marked beats cover idle, walk, run,
dialogue and a return to rest. The cycles play in place on a rehearsal deck.
Select a rig in 01 / Cast and open Nonlinear Animation to edit the strips.
The four source clips on each armature are retained as separate Actions.
The dialogue section is a silent expression study using the original shape
keys. It is independent of the audio-driven runtime animation in the game.

00 is the full lineup, 01–06 are individual portraits and 07 is a three-
quarter group camera. Select one, then press Ctrl + Numpad 0 to switch.
F12 renders the current camera with the authored lights and materials.
Higgsfield 92–93 form the dock and deck. Images 94–95 add a masked rain
finish over the original UV bakes on the wardrobe. All character color,
normal and roughness maps are embedded. No script is needed for playback.
""")
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=B.objects['Rig  /  Eli']
    scene.frame_set(38)
    for screen in B.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.type='SOLID';space.shading.color_type='TEXTURE'
            space.shading.light='STUDIO';space.shading.show_cavity=True
            space.region_3d.view_perspective='CAMERA'
            space.region_3d.view_camera_zoom=10
    scene.render.filepath='//Review_'
    bpy.ops.file.pack_all()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(opts.out).absolute()),compress=True)

def check():
    scene=bpy.context.scene
    missing=[i.name for i in B.images if i.source=='FILE' and not i.packed_file]
    assert not missing,missing
    assert not B.libraries
    images=[i for i in B.images if i.packed_file]
    assert len(images)>=22,[i.name for i in images]
    assert all(min(i.size)>0 for i in images)
    assert len(B.cameras)==8
    assert len(B.lights)==5
    assert len(B.armatures)==6
    assert len(B.actions)>=30
    for name in CAST:
        rig=B.objects['Rig  /  '+name]
        assert len(rig.pose.bones)==23
        assert len(rig.animation_data.nla_tracks)==5
        body=B.objects['Wardrobe  /  '+name]
        assert body.parent==rig and len(body.data.shape_keys.key_blocks)==5
        assert body.modifiers[0].type=='ARMATURE'
        scene.frame_set(21)
        p=rig.pose.bones['foot_r'].matrix.translation.copy()
        scene.frame_set(90)
        assert (p-rig.pose.bones['foot_r'].matrix.translation).length>.03
        scene.frame_set(153)
        assert (p-rig.pose.bones['foot_r'].matrix.translation).length>.02
        scene.frame_set(251)
        assert body.data.shape_keys.key_blocks['BrowRaise'].value>.01
    scene.frame_set(38)
    print('Verified 6 rigs, 24 source actions, 6 facial actions, 30 NLA strips, 8 cameras, 5 lights,',len(images),'packed images, zero dependencies.')

if opts.check:
    bpy.ops.wm.open_mainfile(filepath=str(Path(opts.check).absolute()),load_ui=False)
else:
    build()
check()
if opts.preview:
    scene=bpy.context.scene
    scene.camera=sorted([o for o in B.objects if o.type=='CAMERA'],key=lambda o:o.name)[opts.camera]
    scene.render.resolution_x=opts.width
    scene.render.resolution_y=round(opts.width*1050/2400)
    scene.render.filepath=str(Path(opts.preview).absolute())
    scene.render.image_settings.file_format='PNG'
    scene.cycles.samples=opts.samples
    bpy.ops.render.render(write_still=True)
