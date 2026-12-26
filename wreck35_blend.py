"""Assemble and verify the local crash reconstruction. See wreck35_export.py."""
import sys,json,math,os
from pathlib import Path
import bpy
from mathutils import Vector,Quaternion
out=Path(os.getenv('WRECK35_OUT','/tmp/wreck35'))
data=json.loads((out/'impact35.json').read_text())
stem=out/'Nightjar_Impact_V35'
D=bpy.data
def yz(x,y,z):
    return Vector((x,-z,y))
def check():
    sc=bpy.context.scene
    assert sc.frame_start==1 and sc.frame_end==181 and sc.render.fps==30
    assert sc.camera and sc.camera.animation_data
    parts=[D.objects[p['name']] for p in data['samples']]
    assert len(parts)==27 and all(o.animation_data and o.animation_data.action for o in parts)
    shrapnel=[o for o in sc.objects if o.name.startswith(('Loose trim ','Safety glass '))]
    assert len(shrapnel)==64 and all(o.animation_data for o in shrapnel),len(shrapnel)
    errs=[]
    for i in range(6):
        frame=data['samples'][0]['keys'][i][0]
        sc.frame_set(frame)
        for member,o in zip(data['samples'],parts):
            f,xyz,q=member['keys'][i]
            assert f==frame
            errs.append((o.matrix_world.translation-yz(*xyz)).length)
            qq=Quaternion((q[3],q[0],-q[2],q[1]))
            assert abs(o.matrix_world.to_quaternion().dot(qq))>.99998,(frame,o.name,str(o.rotation_quaternion),q)
    assert max(errs)<.0005,max(errs)
    curves=[m.shape_keys for m in D.meshes if m.shape_keys]
    assert len(curves)==data['morphs']>0,(len(curves),data['morphs'])
    assert all(len(k.key_blocks)==len(data['captures']) for k in curves)
    for i,frame in enumerate(data['captures']):
        sc.frame_set(frame)
        assert all(abs(sum(t.value for t in k.key_blocks[1:])-(i>0))<.01 for k in curves),frame
    import numpy as np
    def coordinates(k):
        arr=np.empty(len(k.data)*3,np.float32)
        k.data.foreach_get('co',arr)
        return arr
    dmax=0.
    for k in curves:
        rest=coordinates(k.key_blocks[0])
        dmax=max(dmax,max(float(np.abs(coordinates(t)-rest).max()) for t in k.key_blocks[1:]))
    assert abs(dmax-data['peak'])<.0003,(dmax,data['peak'])
    print('Verified skin on',len(curves),'meshes. Max axis displacement',round(dmax,4))
    assert all(im.packed_file for im in D.images if im.type=='IMAGE' and im.source=='FILE')
    assert len([im for im in D.images if im.packed_file])>=3
    assert not D.libraries
    sc.frame_set(1)
    print('Checked',len(parts),'hull groups,',len(shrapnel),'independent fittings,',
          len(errs),'Rapier samples, max position error',max(errs),'metres,',len(D.cameras),'cameras',flush=True)
if '--check' in sys.argv:
    check()
    sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='South Port / Nightjar 07'
sc.render.engine='CYCLES'
sc.cycles.samples=72
sc.cycles.sample_clamp_indirect=4.0
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.025
sc.cycles.use_denoising=False
sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2
sc.render.resolution_x=1920
sc.render.resolution_y=1080
sc.render.fps=30
sc.frame_start=1;sc.frame_end=181
sc.world=D.worlds.new('Night / heavy weather')
sc.world.use_nodes=True
sky=sc.world.node_tree.nodes['Background']
sky.inputs[0].default_value=(.091,.168,.264,1)
sky.inputs[1].default_value=.57
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
bpy.ops.import_scene.gltf(filepath=str(stem)+'.glb')
# glTF timestamps begin at zero, the review timeline begins at one.
for act in D.actions:
    shift=1-act.frame_range[0]
    if shift:
        for channel in act.fcurves:
            for pt in channel.keyframe_points:
                pt.co.x+=shift
            channel.update()
def collection(label):
    c=D.collections.new(label)
    sc.collection.children.link(c)
    return c
port=collection('South Port / approach')
rig=collection('Camera and light rig')
glints=collection('Metal sparks / sampled on every frame')
def make(c,name,datum):
    ob=D.objects.new(name,datum)
    c.objects.link(ob)
    return ob
def node(mat,cls,x,y):
    n=mat.node_tree.nodes.new('ShaderNode'+cls)
    n.location=(x,y)
    return n
def plug(mat,socket,to):
    mat.node_tree.links.new(socket,to)
def base(mat):
    return next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def setmat(name,rgb,metal=.3,rough=.4,em=0.):
    m=D.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*rgb,1)
    surface=base(m)
    surface.inputs['Base Color'].default_value=(*rgb,1)
    surface.inputs['Metallic'].default_value=metal
    surface.inputs['Roughness'].default_value=rough
    if em:
        surface.inputs['Emission Color'].default_value=(*rgb,1)
        surface.inputs['Emission Strength'].default_value=em
    return m
plate=D.images.load(str(Path(__file__).parent/'visuals34'/'alloy.jpg'))
plate.colorspace_settings.name='Non-Color'
plate.name='Nightjar / alloy 34'
def texture(m,dist,scale,use_uv=False):
    surf=base(m)
    tex=node(m,'TexImage',-715,-340)
    tex.image=plate
    coord=node(m,'TexCoord',-1180,-340)
    mult=node(m,'VectorMath',-942,-340)
    mult.operation='SCALE'
    mult.inputs[3].default_value=scale
    plug(m,coord.outputs['UV' if use_uv else 'Object'],mult.inputs[0])
    plug(m,mult.outputs[0],tex.inputs['Vector'])
    if not use_uv:tex.projection='BOX'
    rim=node(m,'Bump',-354,-288)
    rim.inputs['Strength'].default_value=.48
    rim.inputs['Distance'].default_value=dist
    plug(m,tex.outputs['Color'],rim.inputs['Height'])
    plug(m,rim.outputs[0],surf.inputs['Normal'])
    plug(m,tex.outputs[0],surf.inputs['Roughness'])
    surf.inputs['Metallic'].default_value=.49
skin=D.materials['Skin']
texture(skin,.055,1,True)
skin.diffuse_color=(.07,.28,.29,1)
# Recreate the emissive source from vertex colours and the packed sign atlas.
for key in ('Nav strip','Light boxes','Threshold'):
    m=D.materials[key]
    graph=m.node_tree
    tex=next((n.image for n in graph.nodes if n.type=='TEX_IMAGE'),None)
    graph.nodes.clear()
    target=node(m,'OutputMaterial',452,0)
    glow=node(m,'Emission',170,0)
    if tex:
        color=node(m,'TexImage',-196,0);color.image=tex
    else:
        color=node(m,'VertexColor',-196,0)
        color.layer_name='Color' if not any(o.type=='MESH' and 'COLOR_0' in o.data.color_attributes for o in sc.objects) else 'COLOR_0'
        for o in sc.objects:
            if o.type=='MESH' and o.active_material==m and o.data.color_attributes:
                color.layer_name=o.data.color_attributes[0].name
                break
    plug(m,color.outputs['Color'],glow.inputs['Color'])
    plug(m,glow.outputs[0],target.inputs['Surface'])
    for f,value in [(1,3.4),(22,3.4),(24,7.4),(27,.3),(30,1.67),(32,.19),(35,1.32),(42,.61),(53,.047)]:
        glow.inputs['Strength'].default_value=value
        glow.inputs['Strength'].keyframe_insert('default_value',frame=f)
    m.diffuse_color=(.95,.36,.049,1)
# A raised, striated industrial facing, recessed window jambs and a service wing.
iron=setmat('Fascia',(.12,.19,.205),.61,.29)
copper=setmat('Oxide',(.31,.085,.029),.65,.32)
window=setmat('Wired glass',(.025,.079,.11),.54,.09)
road=setmat('Wet apron',(.048,.059,.071),.47,.26)
building=setmat('Screen wall',(.093,.142,.158),.64,.28)
lamp=setmat('Marker / cyan',(.085,.62,1.),em=3.17)
gold=setmat('Interior / sodium',(1.,.354,.046),em=3.6)
streak=setmat('Arc / hot', (1,.287,.043),em=14)
yellow=setmat('Safety paint',(.78,.433,.055))
texture(road,.088,.108)
texture(building,.064,.11)
texture(iron,.056,.47)
batches={}
def box(mat,x,y,z,w,h,d):
    v,f=batches.setdefault(mat,([],[]))
    start=len(v)
    for side in [-1,1]:
        for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            v.append(yz(x+w*a*.5,y+h*side*.5,z-d*b*.5))
    for face in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        f.append(tuple(start+i for i in face))
box(road,0,-1,0,1400,2,1400)
box(building,0,64,0,35.4,128,35.4)
box(iron,0,6.2,0,41,12.4,41)
for side in [-1,1]:
    box(building,side*27,11.215,-6,19.16,22.43,45.8)
    box(building,side*27,20.91,-12,14.72,41.82,20.52)
    for i in range(4):
        box(iron,side*(19.2+4.43*i),10,16.97,.47,20,.44)
        box(lamp,side*(19.2+4.43*i),16,17.24,.089,6,.09)
    for k in range(31):
        x=side*17.82;y=13.6+k*3.6
        box(iron,0,y,17.87,35,.213,.55)
        box(iron,x,y,0,.38,.23,35)
        for j in range(5):
            u=(j+.5)*3.38
            box(window,side*u,y+1.58,17.74,3.11,2.61,.145)
            box(window,x,y+1.58,u*2-17,.23,2.61,6.12)
            if (k*71+j*61+side*7)%17<7:
                c=gold if (k+j)%6 else lamp
                box(c,side*u,y+2.73,17.826,3,.115,.105)
                box(c,x+side*.132,y+1.86,u*2-17,.052,1.6,5.68)
            if not j%2:
                box(copper,side*(u+1.58),y+1.61,17.88,.115,3.25,.46)
    for j in range(11):
        z=27+j*6.65
        box(yellow,side*14.52,.013,z,.24,.021,4.71)
        box(yellow,side*15.01,.013,z,.068,.021,4.69)
        box(iron,side*24,.012,z,2.22,.021,.644)
        box(lamp,side*24,.03,z,.9,.043,.124)
    for j in range(7):
        box(copper,side*(16.787-j*.209),6.31,20.56,.105,12.3,.42)
    box(lamp,side*17.59,51,18.11,.187,61,.15)
    for j in range(15):
        x=side*(97+((j*43)%54));z=73-j*15
        h=39+(j*23)%122
        box(building,x,h/2,z,22,h,14.3)
        for k in range(int(h/4)):
            box(lamp if (k+j)%4 else gold,x-side*11.01,k*4,z,.14,.17,10.72)
def mesh(c,label,v,f,mat):
    raw=D.meshes.new(label)
    raw.from_pydata(v,[],f);raw.update()
    raw.materials.append(mat)
    return make(c,label,raw)
for mat,(v,f) in batches.items():
    item=mesh(port,mat.name,v,f,mat)
    if mat in (iron,copper):
        bevel=item.modifiers.new('Radiused edges','BEVEL')
        bevel.width=.031;bevel.segments=2;bevel.limit_method='NONE'

# Export the point samples of the game's incandescent strands. Independent
# welded fragments are represented by animated meshes imported from glTF.
for frame,record in enumerate(data['frames'],1):
    if not record['streaks']:continue
    v=[];f=[]
    for x,y,z,X,Y,Z,width in record['streaks']:
        a=yz(x,y,z);b=yz(X,Y,Z)
        d=b-a
        if d.length<.01:continue
        d.normalize()
        side=d.orthogonal().normalized()*(width*.55)
        front=d.cross(side)
        n=len(v)
        v.extend((a-side,a+side,b,a-front,a+front))
        f.append((n,n+1,n+2));f.append((n+4,n+3,n+2))
    if not v:continue
    line=mesh(glints,'Arc %03d'%frame,v,f,streak)
    line.visible_shadow=False
    for k,hide in [(frame-1,True),(frame,False),(frame+1,True)]:
        line.hide_render=hide
        line.hide_viewport=hide
        line.keyframe_insert('hide_render',frame=k)
        line.keyframe_insert('hide_viewport',frame=k)
def point(o,at):
    o.rotation_euler=(at-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,pos,aim,tint,energy,radius,kind='AREA'):
    bulb=D.lights.new(name,kind)
    bulb.color=tint;bulb.energy=energy
    ob=make(rig,name,bulb)
    if kind=='AREA':
        bulb.shape='DISK';bulb.size=radius
    else:bulb.shadow_soft_size=radius
    ob.location=yz(*pos)
    point(ob,yz(*aim))
    return bulb
light('Deck / sunset',(-38,63,34),(0,37,38),(1,.51,.24),125000,28)
light('Harbour / fill',(21,42,88),(0,31,41),(.35,.75,1),69000,24)
light('Hull / glancing',(32,38,18),(0,36,41),(.36,.81,1),58900,27)
light('Road / raking',(-12,9,21),(4,5,45),(1,.41,.23),20500,12)
light('Pool / beacon',(12,31,46),(0,2,41),(.3,.67,1),15700,15)
light('Landing rim',(-8,41,98),(1,5,48),(.46,.83,1),71500,29)
for title,p,impulse,level in [
 ('Arc flash / primary',(1,42,22),22,186000),
 ('Arc flash / separation',(5,41,32),39,41000),
 ('Arc flash / secondary',(4,4,45),108,75300),
 ('Arc flash / skid',(-6,3,70),119,23000)]:
    flash=light(title,p,(0,0,0),(1,.286,.074),level,2.41,'POINT')
    for offset,value in [(-1,0),(0,.29),(1,1),(3,.54),(5,.24),(8,.41),(11,.166),(18,.06),(21,.131),(23,.036),(35,0)]:
        flash.energy=value*level
        flash.keyframe_insert('energy',frame=impulse+offset)
    for curve in flash.animation_data.action.fcurves:
        for key in curve.keyframe_points:key.interpolation='LINEAR'
def camera(title,lens):
    c=D.cameras.new(title)
    c.lens=lens;c.clip_start=.05;c.clip_end=1750
    return make(rig,title,c)
sc.camera=cam=camera('01 / Follow the pressure hull',27)
cam.rotation_mode='QUATERNION'
centres=[yz(*x['focus']) for x in data['frames']]
for i in range(len(centres)):
    s=Vector();w=0
    for j in range(max(0,i-11),min(i+12,len(centres))):
        amount=math.exp(-((i-j)/6.)**2)
        s+=centres[j]*amount;w+=amount
    s/=w
    progress=min(1,max(0,(i-22)/139.))
    u=progress**2*(3-2*progress)
    offset=yz(53+u*22,15+u*17,19-u*5)
    towards=s+yz(0,.94,2.28)
    cam.location=towards+offset
    cam.rotation_quaternion=(towards-cam.location).to_track_quat('-Z','Y')
    cam.keyframe_insert('location',frame=i+1)
    cam.keyframe_insert('rotation_quaternion',frame=i+1)
for name,origin,look,focal in [
 ('02 / Wall and impact zone',(43,48,55),(1,40,26),41),
 ('03 / Quarter view',(-50,39,78),(0,33,39),31),
 ('04 / Final contact',(49,19,68),(7,4,52),32)]:
    ob=camera(name,focal)
    ob.location=yz(*origin);point(ob,yz(*look))
for title,frame in [('Approach',1),('First contact',22),('Frames separate',42),('Descent',72),('Apron',107),('Runout',138)]:
    sc.timeline_markers.new(title,frame=frame)
sc['solver']='Rapier / 90 Hz'
sc['mass_kg']=round(data['stats']['mass'])
sc['normal_speed_m_s']=63
sc['collision_energy_MJ']=round(data['stats']['energy']*1e-6,3)
sc['secondary_contacts']=data['stats']['contacts']
sc['welds_failed']=data['stats']['broken']
sc['bulkheads']=6
sc['independent_parts']=len(data['samples'])
D.texts.new('Read me').write("""THE EBB LINE   /   NIGHTJAR 07
Test tower contact. Press Space to review six seconds at 30 fps.
The active camera tracks the centre of the pressure hull. Three other
cameras frame the tower, descent and apron. The labels on the timeline
identify the four phases of the crash.

Frame 22 is first contact. The approach shows how the already segmented
assemblies come together. Motion after contact is sampled from the same
fixed-step Rapier simulation as the playable flight. Six structural frames,
four fan pods, pressure doors and removable panels form 27 rigid assemblies.
Another 64 solid and glass fragments run in their own collision group.
All poses and deformations have editable keys. Use the game or rerun
wreck35_export.py to compute a different impact.

The tower is a local test fixture. This scene omits the game's smoke
shader, onboard crew and sound. Sampled streaks and keyed flash lights
stand in for the live heat and arc effects. The hull uses the alloy image
from the flight update. All images are embedded in this file.
""")
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        space=ar.spaces.active
        space.overlay.show_overlays=False
        space.region_3d.view_perspective='CAMERA'
        space.region_3d.view_camera_zoom=14
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.shading.cavity_type='WORLD'
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
check()
bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'.blend',compress=True)
