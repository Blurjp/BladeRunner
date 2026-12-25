"""The Ebb Line | resident wardrobe rehearsal
blender -b -t 3 --factory-startup --python-exit-code 1 -P cast_stage19.py -- --out /tmp/South_Port_Residents_V19.blend
blender -b -t 3 --factory-startup --python-exit-code 1 -P cast_stage19.py -- --check /tmp/South_Port_Residents_V19.blend
"""
import argparse, ast, math, json, sys
from pathlib import Path
import bpy, bmesh
from mathutils import Matrix, Vector

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out',default='/tmp/South_Port_Residents_V19.blend')
parser.add_argument('--check')
parser.add_argument('--preview')
parser.add_argument('--venue',type=int,default=0)
parser.add_argument('--samples',type=int,default=4)
parser.add_argument('--width',type=int,default=1200)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
HERE=Path(__file__).resolve().parent
A=bpy.data
P=math.pi
roster=json.loads((HERE/'residents18.json').read_text())
styles=ast.literal_eval('['+(HERE/'ward18.js').read_text().split('const styles=[')[1].split('\n ]')[0]+']')
venues=['Breakwater Clinic','Lantern Court','Tideglass Hotel','Terminal Nine','Slipway Six','Beacon Studios']
bases=['Eli','Mara','Rowan','Lev','Jett','Vale']
palette=[0x55f6c8,0xffaf4e,0xff8664,0x53cfff,0xff9c33,0xec5462]
beats=[('Idle',0,48,1),('Walk',48,48,2),('Run',96,48,3),('Talk',144,72,2),('Idle',216,24,1)]
assert len(roster)==len(styles)==24

def rgb(code):
    return tuple(((code>>k&255)/255.)**2.2 for k in (16,8,0))

def collection(label,parent):
    c=A.collections.new(label);parent.children.link(c);return c

def add(c,label,data,loc):
    o=A.objects.new(label,data);c.objects.link(o);o.location=loc;return o

def finish(label,code,metal=.2,rough=.4,glow=0):
    m=A.materials.new(label);m.use_nodes=True;m.diffuse_color=(*rgb(code),1)
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if glow:
        bs.inputs['Emission Color'].default_value=m.diffuse_color
        bs.inputs['Emission Strength'].default_value=glow
        m.cycles.emission_sampling='NONE'
    return m

forms={}
def shape(c,label,loc,size,mat,kind='box',rotation=(0,0,0)):
    key=(mat.name,kind)
    if key not in forms:
        mesh=A.meshes.new(kind+' / '+mat.name)
        bm=bmesh.new()
        if kind=='box':bmesh.ops.create_cube(bm,size=1)
        elif kind=='wire':
            # A hollow spectacle rim leaves the eyes unobscured.
            grid=[[bm.verts.new(((.461+.039*math.cos(b*P/4))*math.cos(a*P/20),
                                  (.461+.039*math.cos(b*P/4))*math.sin(a*P/20),
                                   .50*math.sin(b*P/4))) for b in range(8)] for a in range(40)]
            for a in range(40):
                for b in range(8):
                    bm.faces.new([grid[a-1][b-1],grid[a][b-1],grid[a][b],grid[a-1][b]])
        elif kind=='round':bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=16,radius=.5)
        else:bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=40,radius1=.5,radius2=.5,depth=1)
        bm.to_mesh(mesh);bm.free()
        mesh.materials.append(mat)
        if kind=='round':
            for f in mesh.polygons:f.use_smooth=True
        forms[key]=mesh
    o=add(c,label,forms[key],loc);o.scale=size;o.rotation_euler=rotation
    return o

def text(c,body,loc,height,mat,gap=1.05):
    d=A.curves.new(body,'FONT');d.body=body;d.size=height;d.align_x='CENTER';d.align_y='CENTER'
    d.extrude=.0006;d.space_character=gap;d.materials.append(mat)
    o=add(c,body,d,loc);o.rotation_euler.x=P/2;return o

def portrait(c,j,x):
    name=roster[j]['name']
    im=A.images.load(str(HERE/'portraits18'/f'{j}.jpg'))
    im.name=f'Higgsfield {j+1:02d} / {name}';im.pack()
    m=finish('Reference / '+name,0xffffff)
    n=m.node_tree.nodes;link=m.node_tree.links.new
    n.remove(n['Principled BSDF'])
    em=n.new('ShaderNodeEmission');em.location=(0,200);em.inputs['Strength'].default_value=1.22
    tex=n.new('ShaderNodeTexImage');tex.location=(-340,200);tex.image=im
    link(tex.outputs['Color'],em.inputs['Color']);link(em.outputs[0],n['Material Output'].inputs['Surface'])
    n.active=tex;m.cycles.emission_sampling='NONE'
    g=A.meshes.new(name+' / Portrait')
    w=.99;h=w*im.size[1]/im.size[0]
    g.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)])
    g.update();uv=g.uv_layers.new(name='Portrait UV')
    for v,xy in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):v.uv=xy
    g.materials.append(m)
    o=add(c,'Higgsfield / '+name,g,(x,.24,1.434))
    o.visible_shadow=False
    o['Role']=roster[j]['role'];o['Wardrobe reference']=roster[j]['look']
    o['Source']='Higgsfield / portraits18/'+str(j)+'.jpg'
    return o

def import_base(name):
    old=set(A.objects);images=set(A.images)
    bpy.ops.import_scene.gltf(filepath=str(HERE/(name+'.glb')),import_pack_images=True)
    added=set(A.objects)-old
    arm=next(o for o in added if o.type=='ARMATURE')
    body=next(o for o in added if o.type=='MESH' and o.data.shape_keys)
    for o in added-{body,arm}:A.objects.remove(o,do_unlink=True)
    for im in set(A.images)-images:
        im.name=name+' / '+im.name.split('.')[0]
        if im.source=='FILE' and not im.packed_file:im.pack()
    src={t.name:t.strips[0].action for t in arm.animation_data.nla_tracks}
    assert set(src)=={'Idle','Run','Walk','Talk'}
    return arm,body,src

def clip_schedule(arm,body,source,row):
    first=1+240*row['venue'];name=row['name']
    arm.animation_data_clear();anim=arm.animation_data_create()
    actions={k:v.copy() for k,v in source.items()}
    for key,act in actions.items():
        act.name=f'{name} / {key}';act.use_fake_user=True
    for i,(key,shift,num,cycles) in enumerate(beats):
        track=anim.nla_tracks.new();track.name=f'{i+1:02d} / {key}'
        action=actions[key]
        strip=track.strips.new(key,first+shift,action)
        strip.name=f'{name} / {key}';lo,hi=action.frame_range
        strip.scale=num/(cycles*(hi-lo))
        strip.repeat=cycles*(1+(4 if i<4 else 0)/num)
        strip.blend_type='REPLACE';strip.extrapolation='NOTHING'
        if i>0:strip.blend_in=4
    keys=body.data.shape_keys
    def k(n,dt,v):
        q=keys.key_blocks[n];q.value=v;q.keyframe_insert('value',frame=first+dt,group=n)
    for dt in (0,239):
        for n in ('Blink','JawOpen','Smile','BrowRaise'):k(n,dt,0)
    for t in (8,71,116,161,202):
        st=t+((t+row['id']*5)%16)
        for d,v in ((0,0),(2,.95),(6,0)):k('Blink',st+d,v)
    for t in range(144,217,2):
        weight=max(0,min(1,(t-144)/6,(216-t)/6))
        v=.43+.27*math.sin(.643*t+row['id'])+.12*math.cos(t*1.2)
        k('JawOpen',t,v*weight)
        if t%6==0:
            k('Smile',t,(.048+v*.23)*weight);k('BrowRaise',t,(.13+.44*v)*weight)
    keys.animation_data.action.name=name+' / Expression'

def dye(body,row,code,trim):
    mat=body.active_material=body.active_material.copy()
    mat.name=row['name']+' / Dyed coat';mat.diffuse_color=(*rgb(code),1)
    n=mat.node_tree.nodes;link=mat.node_tree.links.new
    bs=n.get('Principled BSDF');base=bs.inputs['Base Color'].links[0].from_socket
    tex=n.new('ShaderNodeTexCoord');tex.location=(-1620,1340)
    axis=n.new('ShaderNodeSeparateXYZ');axis.location=(-1380,1340);link(tex.outputs['Generated'],axis.inputs[0])
    mask=n.new('ShaderNodeValToRGB');mask.location=(-1160,1340);mask.label='Rest height garment mask'
    ramp=mask.color_ramp;ramp.elements[0].position=.3;ramp.elements[1].position=.425
    ramp.elements[1].color=(.86,.86,.86,1)
    ramp.elements.new(.782).color=(.86,.86,.86,1)
    ramp.elements.new(.823).color=(0,0,0,1)
    link(axis.outputs['Z'],mask.inputs[0])
    tint=n.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.location=(-822,984)
    tint.inputs[0].default_value=1;tint.inputs[2].default_value=(*rgb(code),1);tint.label='Coat dye'
    link(base,tint.inputs[1])
    gain=n.new('ShaderNodeMixRGB');gain.blend_type='ADD';gain.location=(-559,981)
    gain.inputs[0].default_value=.23;gain.inputs[2].default_value=(*rgb(code),1);gain.label='Lift on dark cloth'
    link(tint.outputs[0],gain.inputs[1])
    mix=n.new('ShaderNodeMixRGB');mix.location=(-236,1052);mix.label='Face and hardware protection'
    link(mask.outputs[0],mix.inputs[0]);link(base,mix.inputs[1]);link(gain.outputs[0],mix.inputs[2])
    link(mix.outputs[0],bs.inputs['Base Color'])
    n.active=base.node
    mat['Dye hex']=f'#{code:06x}';mat['Trim hex']=f'#{trim:06x}'

def accessories(col,rig,row,kit,trim):
    j=row['id'];name=row['name']
    accent=finish(name+' / Trim',trim,.43,.35)
    def fix(bone,tag,form,loc,size,mat=accent,angle=(0,0,0)):
        o=shape(col,tag+' / '+name,loc,size,mat,form,angle)
        o.parent=rig;o.parent_type='BONE';o.parent_bone=bone
        b=rig.data.bones[bone]
        o.matrix_parent_inverse=(b.matrix_local @ Matrix.Translation((0,b.length,0))).inverted()
        return o
    def head(*a):return fix('head',*a)
    def chest(*a):return fix('chest',*a)
    if str(j) in grooms:
        hair=A.curves.new('Groom / '+name,'CURVE')
        hair.dimensions='3D';hair.bevel_depth=.001;hair.bevel_resolution=1;hair.use_fill_caps=True
        mat=finish('Fiber / '+name,0x222222,0,.54)
        mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*fits[j]['hair'],1)
        hair.materials.append(mat)
        for guide in grooms[str(j)]:
            spline=hair.splines.new('POLY');spline.points.add(len(guide)-1)
            for p,(x,y,z,w) in zip(spline.points,guide):
                p.co=(x*.001,-z*.001,y*.001,1);p.radius=w
        o=add(col,'Groom / '+name,hair,(0,0,1.593))
        o.parent=rig;o.parent_type='BONE';o.parent_bone='head'
        b=rig.data.bones['head']
        o.matrix_parent_inverse=(b.matrix_local@Matrix.Translation((0,b.length,0))).inverted()
    if kit in ('turban','veil'):
        if j==3:head('Wrap','round',(0,.024,1.801),(.266,.284,.176))
        else:
            head('Shawl','round',(0,.014,1.761),(.234,.275,.158))
            for q in (-1,1):head('Shawl edge','round',(q*.093,.002,1.623),(.058,.184,.307),accent,(.13,-q*.127,0))
        for a in range(3 if j==3 else 0):
            head('Fold','round',(0,.009,1.766+.026*a),(.266,.286,.059),accent,(.035,.103*(-1)**a,0))
        if kit=='veil':
            head('Veil','round',(0,.103,1.511),(.284,.204,.53))

            chest('Brooch','disc',(.101,-.175,1.435),(.058,.058,.016),steel,(P/2,0,0))
    if kit in ('hardhat','beret','cap'):
        if kit=='beret':
            head('Crown','round',(-.023,.019,1.767),(.236,.237,.113),accent,(0,.156,0))
        else:head('Crown','round',(0,.019,1.802),(.276,.293,.15),accent)
        if kit=='beret':head('Brim','disc',(0,.003,1.734),(.195,.214,.017))
        else:head('Brim','disc',(0,-.034,1.75),(.275,.351,.024))
        if kit!='beret':head('Insignia','box',(0,-.138,1.785),(.065,.023,.036),brass)
    if kit in ('lens','hardhat') and j!=2:
        # Ada already has her source's own glasses. Dev wears a clear frame.
        y,z={2:(-.143,1.698),4:(-.15,1.695),3:(-.115,1.696)}[styles[j][0]]
        if j==19:y,z=-.155,1.704
        if kit=='hardhat':y,z=-.171,1.79
        for q in (-1,1):
            if j==19:
                head('Frame','wire',(q*.037,y,z),(.063,.059,.005),brass,(P/2,0,0))
            else:
                head('Frame','box',(q*.039,y,z),(.069,.009,.045))
                head('Lens','box',(q*.039,y-.005,z),(.06,.005,.037),visor)
            head('Temple','box',(q*.072,y/2,z+.007),(.004,-y,.005))
        head('Bridge','box',(0,y,z+.004),(.019,.006,.005),brass if j==2 else accent)
    if j==2:
        for q in (-1,1):head('Temple tip','box',(q*.065,-.072,1.677),(.004,.095,.004),brass)
    if kit in ('ear','mic','stripe'):
        head('Receiver','disc',(-.085,-.017,1.659),(.049,.049,.023),ink,(0,P/2,0))
        head('Antenna','disc',(-.099,-.017,1.659),(.036,.036,.01),accent,(0,P/2,0))
        head('Pulse','disc',(-.106,-.017,1.659),(.013,.013,.005),lamp,(0,P/2,0))
    if kit in ('mic','radio'):
        chest('Body mic','box',(-.148,-.162,1.406),(.079,.047,.14),ink)
        chest('Radio lamp','box',(-.148,-.19,1.43),(.055,.012,.017),lamp)
        chest('Aerial','disc',(-.12,-.165,1.509),(.012,.012,.133),ink)
    if j in (0,4,8,10,12,14,16,18,20,22):
        head('Stud','round',(.079,-.042,1.64),(.011,.011,.011),brass)
    if kit=='cans':
        for q in (-1,1):
            chest('Earpad','disc',(q*.165,-.093,1.45),(.154,.154,.076),ink,(0,P/2,0))
            chest('Monitor','disc',(q*.21,-.093,1.45),(.126,.126,.026),accent,(0,P/2,0))

    if kit in ('keys','chain'):
        for a in range(4):
            chest('Key','disc',(.069+a*.022,-.183,1.355),(.01,.01,.108-.017*a),brass)
            chest('Key bit','box',(.073+a*.022,-.183,1.309+.009*a),(.019,.013,.015),brass)
        chest('Clip','disc',(.1,-.181,1.428),(.051,.051,.013),brass,(P/2,0,0))
    if kit=='tie':
        chest('Tie','box',(0,-.165,1.319),(.065,.028,.315))
        chest('Knot','box',(0,-.159,1.492),(.065,.043,.06),accent,(0,.76,0))
    if kit in ('gold','stripe','harness'):
        for q in [-1,1]:
            chest('Epaulette','box',(.216*q,-.034,1.46),(.129,.25,.041))
            if kit=='harness':chest('Strap','box',(.143*q,-.155,1.281),(.073,.046,.413),steel,(0,.12*q,0))
    if j not in (3,4,5,6,7,11,14):
        chest('Identification','box',(.116,-.171,1.35),(.092,.013,.117),ink)
        chest('Band','box',(.116,-.182,1.387),(.081,.009,.026))
        chest('ID','box',(.116,-.182,1.362),(.077,.009,.01),white)

import struct, base64, numpy as np
fits=json.loads((HERE/'head19.json').read_text())
grooms=json.loads((HERE/'groom19.json').read_text())
def apply_face(body,j):
    fit=fits[j]
    g=body.data
    size=len(g.vertices)
    assert size==fit['vertices']
    dtype=np.dtype([('index','<u2'),('delta','<i2',3),('uv','<u2',2),('masks','u1',3)])
    raw=np.frombuffer(base64.b64decode(fit['records']),dtype=dtype)
    index=raw['index']
    # Additive bind-space shape, so all existing expression deltas stay active.
    key=body.shape_key_add(name='Portrait fit',from_mix=False)
    coords=np.empty((size,3),'f')
    g.shape_keys.key_blocks[0].data.foreach_get('co',coords.ravel())
    assert coords[index,2].min()>1.534
    coords[index]+=raw['delta'][:,[0,2,1]]*[.00001,-.00001,.00001]
    key.data.foreach_set('co',coords.ravel());key.value=1
    key.slider_min=0;key.slider_max=1.25
    # Additional projection UV. Keep the native channel active for PBR textures.
    uv=np.zeros((size,2),'f');uv[index]=raw['uv']/65535.
    vi=np.empty(len(g.loops),np.int32);g.loops.foreach_get('vertex_index',vi)
    layer=g.uv_layers.new(name='Portrait UV',do_init=False)
    layer.data.foreach_set('uv',uv[vi].ravel())
    g.uv_layers.active_index=0;g.uv_layers[0].active_render=True
    m=np.zeros((size,3),'f')
    m[index]=raw['masks']/255.
    m*=np.array([.92,.77,.922])
    attr=g.attributes.new(name='Portrait masks',type='FLOAT_VECTOR',domain='POINT')
    attr.data.foreach_set('vector',m.ravel())
    body['Head reference']=roster[j]['name']
    body['Fitted vertices']=int(np.any(raw['delta']!=0,axis=1).sum())
    body['Mapped vertices']=int((raw['masks'][:,0]>127).sum())
    mat=body.active_material;n=mat.node_tree.nodes;link=mat.node_tree.links.new
    bs=n.get('Principled BSDF')
    source=bs.inputs['Base Color'].links[0].from_socket
    def node(type,x,y,label=''):
        a=n.new(type);a.location=(x,y);a.label=label
        return a
    for a in n:
        if a!=bs and a.type!='OUTPUT_MATERIAL':a.location.x-=1090
    channels=node('ShaderNodeAttribute',-1690,-570,'Skin and hair boundaries')
    channels.attribute_name='Portrait masks'
    separate=node('ShaderNodeSeparateXYZ',-1440,-550)
    link(channels.outputs['Vector'],separate.inputs[0])
    proj=node('ShaderNodeUVMap',-1540,-830);proj.uv_map='Portrait UV'
    portrait_tex=node('ShaderNodeTexImage',-1280,-840,'Higgsfield · facial region')
    portrait_tex.image=A.objects['Higgsfield / '+roster[j]['name']].active_material.node_tree.nodes.active.image
    link(proj.outputs['UV'],portrait_tex.inputs[0])
    # Re-tint the original albedo while retaining contrast across its edges.
    def mix_socket(a,b,mode,f,x,y,name=''):
        op=node('ShaderNodeMixRGB',x,y,name)
        op.blend_type=mode
        if isinstance(f,int) or isinstance(f,float):op.inputs[0].default_value=f
        else:link(f,op.inputs[0])
        link(a,op.inputs[1])
        if isinstance(b,list):op.inputs[2].default_value=(*b,1)
        else:link(b,op.inputs[2])
        return op.outputs[0]
    luma=node('ShaderNodeRGBToBW',-1470,200);link(source,luma.inputs[0])
    sq=node('ShaderNodeMath',-1260,226);sq.operation='SQRT';link(luma.outputs[0],sq.inputs[0])
    def tint(tone,gain,bias,x,y):
        comb=node('ShaderNodeMath',x,y);comb.operation='MULTIPLY_ADD'
        link(sq.outputs[0],comb.inputs[0])
        comb.inputs[1].default_value=gain;comb.inputs[2].default_value=bias
        return mix_socket(comb.outputs[0],tone,'MULTIPLY',1,x+198,y)
    complexion=tint(fit['tone'],1.22,.46,-1050,350)
    hair=tint(fit['hair'],2.04,.20,-1040,115)
    skin=mix_socket(source,complexion,'MIX',separate.outputs[1],-630,530,'Skin')
    cover=mix_socket(skin,hair,'MIX',separate.outputs[2],-443,530,'Hair')
    film=mix_socket(portrait_tex.outputs[0],fit['tone'],'ADD',.09,-817,-780,'Soft bounce')
    combined=mix_socket(cover,film,'MIX',separate.outputs[0],-255,535,'Face')
    link(combined,bs.inputs['Base Color'])
    g.update()

def close_view(col,rig,info):
    j=info['id']
    cam=A.cameras.new('Portrait / '+info['name'])
    cam.type='ORTHO';cam.ortho_scale=1.22;cam.clip_start=.025;cam.clip_end=4
    target=Vector((rig.location.x,-.028,rig.location.z+rig.scale.z*1.682))
    o=add(col,cam.name,cam,target+Vector((0,-2.15,.064)))
    o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
    o.hide_viewport=False
    o['Idle frame']=1+240*info['venue']+31


def room(v,bay):
    cx=v*14
    label=venues[v]
    color=finish(label+' / Signal',palette[v],.16,.37,1.16)
    studio=collection(f'{v+1:02d}  /  Rehearsal room',bay)
    portrait_wall=collection(f'{v+1:02d}  /  Portrait references',bay)
    def box(tag,x,y,z,w,d,h,m):
        return shape(studio,tag,(cx+x,y,z),(w,d,h),m)
    box('Studio wall',0,1.21,1.22,11.7,.25,4,ink)
    box('Ground',0,-1.51,-.065,11.72,5.56,.13,steel)
    box('Lower line',0,1.01,.093,10.46,.039,.03,color)
    box('Cove light',0,1.01,2.36,10.46,.039,.014,color)
    for s in [-1,1]:
        box('Bay beam',s*4.94,.886,1.21,.142,.17,3.38,steel)
        box('Practical',s*4.94,.789,1.21,.026,.025,3.19,color)
    for i in range(4):
        j=i+v*4;info=roster[j];center=(i-1.5)*2.39;x=center-.545;ref=center+.55
        box('Recess',center,.962,1.141,2.33,.133,2.32,slate)
        box('Light panel',center-1.113,.84,1.141,.017,.041,1.99,color)
        box('Photo frame',ref,.32,1.431,1.052,.13,1.399,steel)
        box('Matte',ref,.256,1.431,1.023,.023,1.368,ink)
        portrait(portrait_wall,j,cx+ref)
        box('Accent',ref-.458,.211,.553,.021,.015,.246,color)
        box('Legend',ref,.271,.486,.979,.05,.452,ink)
        text(studio,info['name'],(cx+ref+.021,.19,.591),.111,white)
        text(studio,info['role'].upper(),(cx+ref+.021,.19,.449),.052,color)
        text(studio,f'SP  /  {j+1:02d}',(cx+ref+.021,.19,.327),.043,white)
        shape(studio,'Turntable',(cx+x,0,.034),(1.009,1.009,.068),steel,'disc')
        shape(studio,'Rim',(cx+x,0,.07),(1.013,1.013,.012),color,'disc')
        shape(studio,'Crown',(cx+x,0,.087),(.999,.999,.026),ink,'disc')
        base,dye_code,trim,h,w,kit=styles[j]
        base=fits[j]["base"]
        arm,mesh,source=resources[base]
        name=info['name']
        col=collection(f'{j+1:02d}  /  {name}',bay)
        rig=arm.copy();rig.data=arm.data.copy();col.objects.link(rig)
        body=mesh.copy();body.data=mesh.data.copy();col.objects.link(body)
        rig.name='Rig / '+name;rig.data.name=rig.name;rig.data.display_type='STICK'
        body.name='Actor / '+name;body.data.name=name+' / Skinned mesh'
        body.parent=rig;body.modifiers[0].object=rig
        rig.location=(cx+x,0,.102);rig.scale=(w,w,h)
        rig['Role']=info['role'];rig['Resident']=j;rig['Base mesh']=bases[base]
        rig['Wardrobe']=kit;rig['Reference']='Higgsfield / '+name
        clip_schedule(rig,body,source,info)
        dye(body,info,dye_code,trim)
        apply_face(body,j)
        accessories(col,rig,info,kit,trim)
        close_view(col,rig,info)
    text(studio,label.upper(),(cx,.748,2.592),.213,white,1.18)
    text(studio,'THE EBB LINE   /   SOUTH PORT',(cx-3.47,.748,2.592),.076,color)
    text(studio,f'RESIDENTS   /   {4*v+1:02d} — {4*v+4:02d}',(cx+3.47,.748,2.592),.076,color)
    def lamp_area(tag,x,y,z,target,c,power,width,height):
        data=A.lights.new(tag,'AREA');data.shape='RECTANGLE';data.size=width;data.size_y=height
        data.energy=power;data.color=c
        light=add(studio,tag,data,(cx+x,y,z))
        light.rotation_euler=(Vector((cx+target,0,1.17))-light.location).to_track_quat('-Z','Y').to_euler()
    lamp_area('Key',-2.5,-3.15,3.75,-.74,(1,.75,.57),361,4.2,2.3)
    lamp_area('Fill',3.28,-2.91,2.71,1.54,(.61,.78,1),311,4.52,1.7)
    lamp_area('Rim',0,.57,3.22,0,(.4,.8,1),419,8.4,.42)
    name=f'{v+1:02d} / {label}'
    data=A.cameras.new(name);data.type='ORTHO';data.ortho_scale=10.23;data.passepartout_alpha=1
    data.clip_start=.025;data.clip_end=42
    cam=add(studio,name,data,(cx,-9.94,2.052))
    cam.rotation_euler=(Vector((cx,0,1.385))-cam.location).to_track_quat('-Z','Y').to_euler()
    marker=scene.timeline_markers.new(name,frame=v*240+1);marker.camera=cam
    if v==0:scene.camera=cam

def build():
    global scene,ink,steel,white,brass,lamp,visor,slate,resources
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene;scene.name='South Port / Resident reference'
    scene.render.engine='CYCLES';scene.render.fps=24
    scene.render.threads_mode='FIXED';scene.render.threads=3
    scene.cycles.samples=96;scene.cycles.max_bounces=3
    scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=1;scene.cycles.use_denoising=False
    scene.render.resolution_x=3000;scene.render.resolution_y=948
    scene.render.resolution_percentage=100
    scene.frame_start=1;scene.frame_end=1440
    scene.unit_settings.system='METRIC'
    world=A.worlds.new('Blue hour');scene.world=world;world.use_nodes=True
    sky=world.node_tree.nodes['Background'];sky.inputs['Color'].default_value=(.148,.231,.32,1);sky.inputs['Strength'].default_value=.42
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    ink=finish('Ebonite',0x0b171e,.21,.56)
    slate=finish('Enamel',0x182732,.38,.57)
    steel=finish('Steel',0x465865,.69,.4)
    white=finish('Bone',0xffedce,.18,.53,.66)
    brass=finish('Brass',0xdc9a39,.65,.38)
    lamp=finish('Indicator',0xff9a43,0,.31,1.62)
    visor=finish('Lens',0x212d33,.64,.12)
    resources=[import_base(name) for name in bases]
    for i,label in enumerate(venues):
        room(i,collection(f'{i+1:02d}   /   {label}',scene.collection))
    for arm,body,src in resources:
        A.objects.remove(body,do_unlink=True);A.objects.remove(arm,do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=A.objects['Rig / Nina Cole']
    scene.frame_set(32)
    notes=A.texts.new('READ ME / Residents')
    notes.write("""THE EBB LINE   /   SOUTH PORT   /   RESIDENTS

The 24 named residents are editable variants of the four clear-faced source rigs.
Portrait fit is an independent shape key. At 0 it restores donor geometry.
At 1 it fits the neutral shape to landmarks from the selected portrait.
The second UV layer provides region-limited color over the source skin.
Select the Portrait cameras for close inspection in the corresponding venue.
Each actor has independent mesh data, bones, NLA strips, facial shape keys
and clothing dye nodes. The packed Higgsfield pictures to their right are
identity references. The six shared base heads are approximate stand-ins.
Select a resident collection to edit their wardrobe or attached props.

Play at 24 fps. The camera switches automatically every 240 frames.
Within a group the first 48 frames are idle, 48 walking, 48 running,
72 talking and 24 back at rest. This is a silent rehearsal of the
source clips. The browser adds procedural motion and dialogue cues.
Use F12 for Cycles materials. Solid texture view shows the source bakes.
The editable clothing dye and trim are visible in the rendered view.

"""+'\n'.join(f'{v*240+1:04d}    {name}' for v,name in enumerate(venues)))
    for screen in A.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            sp=area.spaces.active;sp.overlay.show_overlays=False
            sp.shading.type='SOLID';sp.shading.color_type='TEXTURE';sp.shading.light='STUDIO'
            sp.shading.show_cavity=True;sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=10
    scene.render.filepath='//Residents_'
    bpy.ops.file.pack_all();bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.out).absolute()),compress=True)

if not args.check:build()
else:bpy.ops.wm.open_mainfile(filepath=str(Path(args.check).absolute()),load_ui=False)

def check():
    scene=bpy.context.scene
    images=[im for im in A.images if im.packed_file]
    assert len(images)>=42,[(im.name,im.size[:]) for im in images]
    assert len([i for i in images if i.name.startswith('Higgsfield ')])==24
    assert all(min(i.size)>0 for i in images)
    assert not A.libraries
    assert not [im.name for im in A.images if im.source=='FILE' and not im.packed_file]
    assert len(A.cameras)==30 and len(scene.timeline_markers)==6
    rigs=[o for o in A.objects if o.type=='ARMATURE']
    assert len(rigs)==len(set(o.data for o in rigs))==24
    meshes=set();actions=set();expressions=set()
    for g in range(6):
        start=1+g*240
        scene.frame_set(start+10)
        assert scene.camera.name.endswith(venues[g]),(g,scene.camera.name)
        samples=[]
        for row in roster[4*g:4*g+4]:
            name=row['name'];rig=A.objects['Rig / '+name];body=A.objects['Actor / '+name]
            assert body.parent==rig and body.modifiers[0].object==rig
            meshes.add(body.data)
            assert len(rig.pose.bones)==23 and len(rig.animation_data.nla_tracks)==5
            for t in rig.animation_data.nla_tracks:actions.add(t.strips[0].action)
            expressions.add(body.data.shape_keys.animation_data.action)
            assert len(body.data.shape_keys.key_blocks)==6
            assert body.data.shape_keys.key_blocks['Portrait fit'].value==1
            assert body['Fitted vertices']>2000 and body['Mapped vertices']>800
            assert body.data.uv_layers.active_index==0 and 'Portrait UV' in body.data.uv_layers
            assert 'Portrait masks' in body.data.attributes
            assert A.objects['Higgsfield / '+name].active_material.node_tree.nodes.active.image.packed_file
            samples.append((rig,body,rig.pose.bones['foot_r'].matrix.translation.copy()))
            parts=[ob for ob in rig.children if ob.parent_type=='BONE']
            assert len(parts)>0,name
            for ob in parts:
                loc=rig.matrix_world.inverted() @ ob.matrix_world.translation
                assert abs(loc.x)<.58 and abs(loc.y)<.58 and .65<loc.z<2.11,(name,ob.name,loc)
        scene.frame_set(start+59)
        for rig,body,point in samples:
            assert (rig.pose.bones['foot_r'].matrix.translation-point).length>.01,rig.name
        scene.frame_set(start+169)
        for rig,body,point in samples:
            assert body.data.shape_keys.key_blocks['BrowRaise'].value>.01,body.name
    assert len(meshes)==24 and len(actions)==96 and len(expressions)==24
    scene.frame_set(32)
    print('Verified 24 independent actors, 96 source action copies, 24 expression tracks, 120 NLA strips, 24 individual facial fits, 30 cameras, 6 markers,',len(images),'packed images.')
check()
if args.preview:
    sc=bpy.context.scene;sc.frame_set(240*args.venue+32)
    sc.render.resolution_x=args.width;sc.render.resolution_y=round(args.width*.316)
    sc.render.filepath=str(Path(args.preview).absolute());sc.render.image_settings.file_format='PNG'
    sc.cycles.samples=args.samples
    bpy.ops.render.render(write_still=True)
