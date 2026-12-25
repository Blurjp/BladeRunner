"""Run blender -b -t 6 --python-exit-code 1 -P export16.py [-- /tmp/model16.json]"""
import bpy as b
import math, json, subprocess, sys
from pathlib import Path
from mathutils import Matrix, Vector
root=Path(__file__).resolve().parent
raw=Path(sys.argv[sys.argv.index('--')+1]).read_bytes() if '--' in sys.argv else subprocess.check_output(['node',str(root/'model16.mjs')])
rooms=json.loads(raw)
assert len(rooms)==2
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
s=b.context.scene
s.name='THE NIGHT TENANT   /   South Port'
s.unit_settings.system='METRIC'
s.render.engine='CYCLES'
s.render.resolution_x,s.render.resolution_y=1600,900
s.cycles.samples=192
s.cycles.sample_clamp_indirect=2
s.view_settings.exposure=.65
s.cycles.max_bounces=5
s.cycles.adaptive_threshold=.015
s.cycles.use_adaptive_sampling=True
s.cycles.diffuse_bounces=3
s.cycles.glossy_bounces=3
s.cycles.use_denoising=False
s.world=b.data.worlds.new('Harbour sky')
s.world.color=(.08,.16,.22)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.frame_start,s.frame_end=1,240
A=Matrix.Rotation(math.pi/2,4,'X')
cache={}
def shader(m):
    key=json.dumps(m,sort_keys=True)
    if key in cache:return cache[key]
    id=m.get('map')
    typ='Luminous' if m['glow'] else 'Alloy' if m['metal']>.5 else 'Surface'
    rgb=tuple(m['color'])+(1,)
    mat=b.data.materials.new(typ+(' / HF %02d'%id if id is not None else ' / '+''.join('%02X'%int(255*x**.4545) for x in rgb[:3])))
    cache[key]=mat
    mat.diffuse_color=rgb
    mat.use_nodes=True
    mat.cycles.emission_sampling="NONE"  # Illumination is driven by the fixtures and bounce lights.
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    p=nodes.get('Principled BSDF')
    def setv(k,v):p.inputs[k].default_value=v
    setv('Base Color',rgb);setv('Roughness',m['rough']);setv('Metallic',m['metal'])
    if m['alpha']<1:
        setv('Alpha',m['alpha']);setv('Transmission Weight',.4)
    if m['glow']:
        setv('Emission Color',rgb);setv('Emission Strength',.98 if id is not None else 3.3)
    if not m['glow'] and id is None:
        # The patina follows metric space instead of stretching with a bar or screw.
        coords=nodes.new('ShaderNodeTexCoord');coords.location=(-1210,-140)
        noise=nodes.new('ShaderNodeTexNoise');noise.location=(-982,-140)
        noise.inputs['Scale'].default_value=32
        noise.inputs['Detail'].default_value=4
        link(coords.outputs['Object'],noise.inputs['Vector'])
        ramp=nodes.new('ShaderNodeMapRange');ramp.location=(-554,-72)
        ramp.inputs['To Min'].default_value=.23;ramp.inputs['To Max'].default_value=.72
        link(noise.outputs['Fac'],ramp.inputs[0])
        link(ramp.outputs[0],p.inputs['Roughness'])
        bump=nodes.new('ShaderNodeBump');bump.location=(-325,-294)
        bump.inputs['Distance'].default_value=.004;bump.inputs['Strength'].default_value=.22
        link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    if id is not None:
        im=b.data.images.load(str(root/'maps'/('%d.jpg'%id)),check_existing=True)
        if not im.packed_file:im.pack()
        if m['glow']:
            # A window should outshine a shelf without bleaching its outlines.
            setv('Emission Strength',1.75 if id in [54,56,65] else .54 if id in [58,64] else .92)
        tex=nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-840,280)
        tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1
        tint.location=(-445,280);tint.inputs[2].default_value=rgb
        link(tex.outputs[0],tint.inputs[1]);link(tint.outputs[0],p.inputs['Base Color'])
        if m['glow']:link(tint.outputs[0],p.inputs['Emission Color'])
        if m.get('bump'):
            bump=nodes.new('ShaderNodeBump');bump.location=(-380,-60)
            bump.inputs['Distance'].default_value=.018;bump.inputs['Strength'].default_value=.39
            link(tex.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    return mat
def add(name,data,group,world):
    obj=b.data.objects.new(name,data);group.objects.link(obj);obj.matrix_world=world
    return obj
def geo(row):
    kind=row['type']
    if kind=='Plane':
        return [(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)],[(0,1,2,3)]
    if kind=='Box':
        verts=[(x,y,z) for z in (-.5,.5) for x,y in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
        faces=[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
        return verts,faces
    if kind=='Cylinder':
        n=28
        verts=[(.5*math.cos(i*math.tau/n),.5*math.sin(i*math.tau/n),z) for z in (-.5,.5) for i in range(n)]
        faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        return verts,faces
    v,t=row['points'],row['tris']
    return [v[i:i+3] for i in range(0,len(v),3)],[t[i:i+3] for i in range(0,len(t),3)]
def item(row):
    w=offset@A@Matrix([row['world'][i:i+4] for i in range(0,16,4)]).transposed()
    kind=row['type']
    if kind=='Point':
        light=b.data.lights.new('Practical','POINT');light.energy=row['energy']*13.7;light.color=row['color'];light.shadow_soft_size=.47
        add('Practical',light,groups['Lighting'],w);return
    if kind in {'Box','Cylinder'}:w=w@A.inverted()
    pos,rot,size=w.decompose()
    w=Matrix.Translation(pos)@rot.to_matrix().to_4x4()
    mat=shader(row['mat'])
    sign=row['sign']
    zone='Signage' if sign else 'Lighting' if row['mat']['glow'] and 'map' not in row['mat'] else 'Architecture' if max(size)>4 or abs(pos.y)>5 or pos.z>3.4 else 'Props'
    name='Sign' if sign else 'Panel %02d'%row['mat']['map'] if 'map' in row['mat'] else kind
    mesh=b.data.meshes.new(name)
    v,f=geo(row)
    mesh.from_pydata([(x*size.x,y*size.y,z*size.z) for x,y,z in v],[],f)
    mesh.materials.append(mat)
    if kind=='Plane':
        u,v,x,y=row.get('uv',[1,1,0,0]);layer=mesh.uv_layers.new()
        for loop,coord in zip(layer.data,[(x,y),(x+u,y),(x+u,y+v),(x,y+v)]):loop.uv=coord
    if kind in {'Sphere','Torus','Cylinder'}:
        for poly in mesh.polygons:poly.use_smooth=kind!='Cylinder' or poly.index>1
    mesh.update()
    ob=add(name,mesh,groups[zone],w)
    if kind in {'Box','Cylinder'} and min(size)>.027:
        bevel=ob.modifiers.new('Edge radius','BEVEL')
        bevel.width=min(min(size)*.086,.016);bevel.segments=3;bevel.harden_normals=True
    if sign:
        for i,line in enumerate(sign['lines']):
            font=b.data.curves.new(line,'FONT')
            font.body=line;font.align_x='CENTER';font.align_y='CENTER'
            font.size=min(size.y*(.25 if i else .54),size.x/(len(line)*.77))
            font.extrude=.0017;font.space_character=1.05
            font.materials.append(shader(dict(color=sign['ink'],rough=.5,metal=0,alpha=1,glow=True)))
            add(line,font,groups['Signage'],w@Matrix.Translation((0,(-.235 if i else .135)*size.y,.005)))
# Every pose is recorded in the same Y-up space as the game. Lights here are soft
# reflected fills that supplement the fixture bulbs in path-traced views.
def scene_pos(p):
    return offset@A@Vector(p)
def aim(eye,target):
    eye=scene_pos(eye);target=scene_pos(target)
    return Matrix.Translation(eye)@(target-eye).to_track_quat('-Z','Y').to_matrix().to_4x4()
def bounce(name,xyz,toward,width,intensity,tint):
    data=b.data.lights.new(name,'AREA')
    data.shape='DISK';data.size=width;data.energy=intensity;data.color=tint
    add(name,data,groups['Lighting'],aim(xyz,toward))
def shot(label,frame,eye,subject,lens,aperture=7.1):
    cam=b.data.cameras.new(label)
    cam.lens=lens;cam.clip_start=.025;cam.clip_end=50
    cam.dof.use_dof=True;cam.dof.aperture_fstop=aperture
    cam.dof.focus_distance=(Vector(eye)-Vector(subject)).length
    cam.dof.aperture_blades=8
    obj=add('%03d   /   %s'%(frame,label),cam,groups['Cameras'],aim(eye,subject))
    s.timeline_markers.new(label,frame=frame).camera=obj
    if frame==1:s.camera=obj
    captions.append('%3d   %s'%(frame,label))
captions=[]
for i,room in enumerate(rooms):
    title='%02d   /   %s   /   %s'%(i+1,room['name'],room['site'])
    c=b.data.collections.new(title);s.collection.children.link(c)
    groups={}
    for category in ['Architecture','Props','Signage','Lighting','Cameras','Interaction points']:
        sub=b.data.collections.new(room['name']+'  |  '+category)
        c.children.link(sub);groups[category]=sub
    offset=Matrix.Translation((i*25,0,0))
    for row in room['items']:item(row)
    for n,goal in enumerate(room['targets']):
        p=scene_pos((goal['x'],1.91,goal['z']))
        obj=add(goal['name'],None,groups['Interaction points'],Matrix.Translation(p))
        obj.empty_display_type='SPHERE';obj.empty_display_size=.12
        obj['game_target_index']=n;obj['room_index']=i
    if i==0:
        bounce('Night spill',(-9.26,2.58,-2.45),(-2.52,1.13,.07),4.76,486,(.33,.7,1))
        bounce('Table bounce',(-4.33,3.537,-.5),(-5.157,.792,-2.41),3.4,187,(1,.59,.32))
        bounce('Kitchen bounce',(-.961,3.448,-4.21),(-1.136,1.14,-7.197),2.333,107,(1,.643,.35))
        bounce('Lamp bounce',(4.992,3.414,-1.93),(3.45,.682,-4.265),3.049,170,(.51,.742,1))
        bounce('Lift spill',(8.317,3.214,-4.51),(8.31,.686,-7.22),2.42,103,(.38,.782,1))
        shot('Apartment   /   Night windows',1,(.914,1.789,3.765),(-4.014,1.52,-4.957),20)
        shot('Kitchen   /   Missing stove',25,(-3.711,1.591,-3.643),(-1.18,1.349,-7.18),29,3.2)
        shot('Bedroom   /   Answering machine',49,(5.864,1.623,-1.133),(3.978,1.36,-5.506),22)
        shot('Hall   /   Intercom',73,(4.723,1.703,5.66),(7.154,1.747,2.194),28)
        shot('Hall   /   Elevator',97,(8.165,1.714,-.332),(8.381,1.58,-7.346),24)
    else:
        bounce('Water spill',(-.512,2.247,-7.09),(-.45,1.61,-1.811),4.298,389,(.221,.716,1))
        bounce('Desk bounce',(.384,3.54,.86),(-.347,.624,-2.23),3.18,210,(.483,.84,1))
        bounce('Pump bounce',(-7.52,3.54,.381),(-7.19,.401,-4.87),2.638,174,(.339,.672,1))
        bounce('Recorder bounce',(6.052,3.428,-3.51),(6.501,1.303,-6.326),2.84,123,(1,.64,.333))
        bounce('Emergency spill',(7.113,3.366,6.871),(6.987,1.378,2.94),3.38,163,(.4,.79,1))
        shot('Exchange   /   Below tide',121,(-1.783,1.654,4.772),(-.074,1.642,-2.531),21)
        shot('Switchboard   /   Patch cords',145,(1.493,1.859,.96),(-.719,1.566,-2.439),31,3.2)
        shot('West   /   Pump gallery',169,(-5.696,1.73,1.534),(-7.036,1.698,-4.914),20)
        shot('East   /   Listening vault',193,(4.679,1.63,-2.174),(6.913,1.517,-6.319),25,4.5)
        shot('Emergency   /   Cutover',217,(8.913,1.695,6.913),(6.847,1.693,2.636),25,4.5)
s.frame_set(1)
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        sv=area.spaces.active
        sv.region_3d.view_perspective='CAMERA';sv.region_3d.view_camera_zoom=7
        sv.overlay.show_overlays=False
        sv.shading.color_type='MATERIAL';sv.shading.show_cavity=True;sv.shading.cavity_type='BOTH'
b.ops.object.select_all(action='DESELECT')
b.data.texts.new('START HERE').write('THE NIGHT TENANT   /   V16\n\n'+'\n'.join(captions)+
 '\n\nEnter a frame number and press F12 for a lit Cycles view. The default solid view is for editing. Toggle overlays to see the eight interaction points.\n'
 'The two interiors are 25 m apart in this file. The scene is in metres. Each set has its own collection of architecture, lighting, props, signs and cameras.\n'
 'Higgsfield textures are packed. The actors, interface and gameplay scripts are part of the browser version.\n')
for im in b.data.images:
    if im.source=='FILE' and not im.packed_file:im.pack()
b.ops.wm.save_as_mainfile(filepath=str(root/'The_Night_Tenant_V16.blend'),compress=True)
