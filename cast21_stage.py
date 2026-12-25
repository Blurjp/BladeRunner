"""Build editable caller rigs and play six synchronized takes.
blender -b -t 2 --factory-startup --python-exit-code 1 -P cast21_stage.py -- /tmp/South_Port_Callers_V21.blend [--proof]
"""
from pathlib import Path
from mathutils import Matrix,Vector
import bpy,math,json,numpy as np,sys,ast,hashlib,bisect,bmesh,base64,struct
HERE=Path(__file__).resolve().parent
# Share the resident importer, UV and PBR implementation without triggering
# its command-line scene build. Use existing caller voice/phone recordings.
def routines(file,names):
 tree=ast.parse((HERE/file).read_text())
 tree.body=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names.split()]
 assert len(tree.body)==len(names.split())
 exec(compile(tree,file,'exec'),globals())
routines('cast_stage19.py','rgb collection add finish shape text import_base dye apply_face close_view')
routines('performance19.py','viseme')
family=[[0,0,0,0],[.016,1,0,0],[.14,.45,.03,.15],[.48,0,0,.88],[.4,0,.72,.04],[.76,0,.3,.07],[.24,.17,.32,0],[.32,0,.05,.1]]
fits=json.loads((HERE/'cast21.json').read_text())
roster=[q for case in json.loads((HERE/'callers20.json').read_text()) for q in case[2]]
for speaker,file in zip(roster,json.loads((HERE/'mile21.json').read_text())):
 speaker['line']=file['line']
timing=json.loads((HERE/'timing19.json').read_text())
A=bpy.data;P=math.pi;forms={}
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.fps=24;sc.render.engine='CYCLES';sc.name='The Ebb Line / Caller sessions'
sc.render.resolution_x=1600;sc.render.resolution_y=1000;sc.render.resolution_percentage=100
sc.cycles.samples=64;sc.cycles.max_bounces=3;sc.cycles.use_denoising=False
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.world=A.worlds.new('Harbor');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.112,.171,.22,1)
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.use_sequencer=False;sc.sync_mode='AUDIO_SYNC'
seq=sc.sequence_editor_create()
stage=seq.sequences if hasattr(seq,'sequences') else seq.strips
resources={k:import_base(n) for k,n in [(0,'Eli'),(3,'Lev'),(4,'Jett')]}
sheet=A.texts.new('00 / Caller session')
sheet.write('THE EBB LINE   /   NIGHT DESK   /   24 FPS\n\nUse rendered mode to see the portrait materials. Six independent takes.\nPortrait fit is additive. Reset to zero to expose the base head.\nHair is a set of editable guide splines. Original texture channels and portrait masks are separate.\nPacked audio and mouth curves are matched to the first call of each field assignment.\n\n')
slate=finish('Matte',0x162634);brass=finish('Brushed brass',0xd8a55c,.8,.29)
line=finish('Pilot lamp',0x7bc2bb,.2,.32,.72)
def lamp(col,tag,position,target,rgb,power,w):
 d=A.lights.new(tag,'AREA');d.shape='DISK';d.size=w;d.energy=power;d.color=rgb
 m=add(col,tag,d,position)
 m.rotation_euler=(Vector(target)-m.location).to_track_quat('-Z','Y').to_euler()
def garment(col,rig,spec):
 name=spec['name']
 trim=finish(name+' / Trim',spec['trim'],.4,.38)
 def attach(o,bone='head'):
  o.parent=rig;o.parent_type='BONE';o.parent_bone=bone
  b=rig.data.bones[bone]
  o.matrix_parent_inverse=(b.matrix_local@Matrix.Translation((0,b.length,0))).inverted()
  return o
 hair=A.curves.new('Hair / '+name,'CURVE')
 hair.dimensions='3D';hair.bevel_depth=.001;hair.bevel_resolution=1;hair.use_fill_caps=True
 fiber=finish('Fiber / '+name,0x202020,0,.58)
 fiber.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*spec['hair'],1)
 hair.materials.append(fiber)
 for guide in spec['hairGuides']:
  spline=hair.splines.new('POLY');spline.points.add(len(guide)-1)
  for q,(x,y,z,w) in zip(spline.points,guide):q.co=(x*.001,-z*.001,y*.001,1);q.radius=w
 attach(add(col,hair.name,hair,(0,0,1.593)))
 def tab(tag,x,y,z,w,h,d,mat,roll=0):
  attach(shape(col,tag,(x,-z,1.385+y),(w,d,h),mat,rotation=(0,-roll,0)),'chest')
 if i in (0,2):
  tab('Insignia',-.112,-.018,.145,.079,.043,.015,slate)
  if i==0:
   for n in range(-2,3):tab('Taxi band',-.112+n*.014,-.018+(.006 if n%2 else -.006),.154,.013,.013,.004,trim)
  else:
   tab('Rescue bar',-.112,-.018,.154,.032,.009,.005,trim);tab('Rescue bar',-.112,-.018,.154,.009,.032,.005,trim)
 if i in (1,4):
  tab('Communicator',.132,-.073,.142,.083,.067,.026,slate)
  tab('Indicator',.132,-.063,.158,.066,.012,.006,trim)
  for k in range(-2,3):tab('Grille',.132+k*.012,-.084,.157,.005,.011,.004,brass)
 if i==3:
  for q in (-1,1):
   tab('Harness',q*.114,-.076,.142,.057,.355,.018,trim,-q*.146)
   tab('Brass slider',q*.119,-.026,.155,.066,.033,.012,brass)
   tab('Slider core',q*.119,-.026,.162,.052,.019,.006,trim)
  tab('Apron bib',0,-.173,.177,.296,.246,.023,trim)
 if i==5:
  frame=A.curves.new('Spectacles','CURVE')
  frame.dimensions='3D';frame.bevel_depth=.0013;frame.bevel_resolution=2;frame.materials.append(brass)
  def guide(pts):
   s=frame.splines.new('POLY');s.points.add(len(pts)-1)
   for p,(x,y,z) in zip(s.points,pts):p.co=(x,-z,y,1)
  sp=lambda x: math.copysign(abs(x)**.62,x)
  for q in [-1,1]:
   guide([(q*(.034+.027*sp(math.cos(t))),.069+.015*sp(math.sin(t)),.142-.008*math.cos(t)) for t in np.linspace(0,2*P,51)])
   guide([(q*.06,.07,.134),(q*.076,.073,.097),(q*.078,.068,.026)])
  guide([(-.008,.07,.15),(0,.074,.152),(.008,.07,.15)])
  attach(add(col,'Wire frames',frame,(0,0,1.593)))
def facial(body,spec):
 # Preserve the original closed lips at rest. Articulation is centred on
 # each rig's measured vermilion border and independent of the portrait fit.
 g=body.data;keys=g.shape_keys.key_blocks
 raw=np.empty((len(g.vertices),3),'f');keys[0].data.foreach_get('co',raw.ravel())
 fit=raw.copy();keys['Portrait fit'].data.foreach_get('co',fit.ravel())
 cx,rx,a,b,c,z0=spec['mouth'];x,z,y=fit.T*[[1000],[-1000],[1000]]
 u=(1000*raw[:,0]-cx)/rx;h=1000*raw[:,2]-(a*u*u+b*u+c)
 def step(x,lo,hi):
  q=np.clip((x-lo)/(hi-lo),0,1);return q*q*(3-2*q)
 weight=step(z,z0-66,z0-15)*(1-step(abs(x),36,84))*(1-step(h,-7,5))*step(y,1531,c-23)
 weight*=((y<1680)&(abs(x)<109))
 base=raw.copy();base[:,2]-=weight*.0145;base[:,1]+=weight*.003
 keys['JawOpen'].data.foreach_set('co',base.ravel())
 w=np.exp(-u*u*.8-h*h/198)*step(z,z0-22,z0)
 for tag,axis,d in [('Round',1,-.0063*w),('Wide',0,(fit[:,0]-cx*.001)*.16*w)]:
  key=body.shape_key_add(name=tag,from_mix=False);v=raw.copy();v[:,axis]+=d;key.data.foreach_set('co',v.ravel())
 oral=np.column_stack([u,h,step(z,z0-13,z0+7)]).astype('f')
 attr=g.attributes.new(name='Lip coordinates',type='FLOAT_VECTOR',domain='POINT');attr.data.foreach_set('vector',oral.ravel())
 nt=body.active_material.node_tree
 link=nt.links.new
 bs=nt.nodes['Principled BSDF'];old=bs.inputs['Base Color'].links[0].from_socket
 def node(typ,x,y):
  n=nt.nodes.new(typ);n.location=(x,y);return n
 def plug(v,s):
  if isinstance(v,(int,float)):s.default_value=v
  else:link(v,s)
 def op(kind,x,y,first,second=None,clamp=False):
  n=node('ShaderNodeMath',x,y);n.operation=kind;n.use_clamp=clamp;plug(first,n.inputs[0])
  if second is not None:plug(second,n.inputs[1])
  return n.outputs[0]
 # Soften the second reflection from the donor micro-normal around the eye.
 a=node('ShaderNodeAttribute',-1680,-2630);a.attribute_name='Portrait masks'
 sep=node('ShaderNodeSeparateXYZ',-1430,-2630);link(a.outputs['Vector'],sep.inputs[0])
 skin=sep.outputs[0]
 for n in nt.nodes:
  if n.label=='Soft bounce':n.inputs[0].default_value=.019
  if n.type=='NORMAL_MAP':
   link(op('SUBTRACT',-1160,-2470,1,op('MULTIPLY',-1370,-2420,skin,.83)),n.inputs['Strength'])
 for k,value,v in [('Roughness',.657,-2870),('Specular IOR Level',.19,-3110)]:
  if k not in bs.inputs:continue
  oldval=bs.inputs[k]
  m=node('ShaderNodeMixRGB',-921,v);link(skin,m.inputs[0])
  if oldval.is_linked:link(oldval.links[0].from_socket,m.inputs[1])
  else:m.inputs[1].default_value=(*(oldval.default_value,)*3,1)
  m.inputs[2].default_value=(value,value,value,1);link(m.outputs[0],oldval)
 m=node('ShaderNodeAttribute',-2050,-1520);m.attribute_name='Lip coordinates'
 sep=node('ShaderNodeSeparateXYZ',-1800,-1520);link(m.outputs['Vector'],sep.inputs[0]);x,y,z=sep.outputs
 live=node('ShaderNodeValue',-1560,-1840);live.label='Aperture';drive=live.outputs[0]
 d=op('MULTIPLY',-1580,-1290,x,x)
 width=op('SQRT',-1170,-1280,op('SUBTRACT',-1380,-1280,1,d,True))
 ht=op('MULTIPLY',-980,-1330,width,drive)
 center=op('ABSOLUTE',-1300,-1590,y)
 extent=op('SUBTRACT',-778,-1480,ht,center,True)
 mask=op('MULTIPLY',-570,-1480,extent,z)
 top=op('MULTIPLY',-870,-1840,op('MULTIPLY',-1090,-1850,y,.91,True),op('SUBTRACT',-1090,-2030,drive,1.83,True))
 inner=node('ShaderNodeMixRGB',-640,-1900);inner.inputs[1].default_value=(.021,.004,.006,1);inner.inputs[2].default_value=(.48,.38,.32,1)
 link(top,inner.inputs[0]);mix=node('ShaderNodeMixRGB',-212,-1100)
 link(mask,mix.inputs[0]);link(old,mix.inputs[1]);link(inner.outputs[0],mix.inputs[2]);link(mix.outputs[0],bs.inputs['Base Color'])
 return drive
first=1;frames=[]
for i,spec in enumerate(fits):
 name=spec['name'];info=roster[i];info['venue']=0;info['id']=i
 col=collection(f'{24+i} / {name}',sc.collection)
 arm,body0,clips=resources[spec['base']]
 rig=arm.copy();rig.data=arm.data.copy();col.objects.link(rig);rig.name='Rig / '+name
 body=body0.copy();body.data=body0.data.copy();col.objects.link(body);body.name='Actor / '+name
 body.parent=rig;body.modifiers[0].object=rig
 x=i*5;rig.location.x=x;rig.scale=(spec['width'],spec['width'],spec['height'])
 rig.data.display_type='STICK';rig['Role']=spec['role'];rig['ID']=24+i
 im=A.images.load(str(HERE/'visuals20'/f'{22+i}.jpg'));im.pack();im.name='Higgsfield / '+name
 # An editable reference panel sits to the right of each actor, out of the close shot.
 mat=finish('Source / '+name,0xffffff);nt=mat.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
 bs=nt.nodes['Principled BSDF'];nt.links.new(tex.outputs[0],bs.inputs['Base Color']);nt.nodes.active=tex
 geo=A.meshes.new('Reference');geo.from_pydata([(-.435,0,-.58),(.435,0,-.58),(.435,0,.58),(-.435,0,.58)],[],[(0,1,2,3)])
 uv=geo.uv_layers.new()
 for j,pair in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[j].uv=pair
 geo.materials.append(mat);add(col,im.name,geo,(x+1.19,.18,1.39))
 dye(body,info,spec['coat'],spec['trim']);apply_face(body,i);drive=facial(body,spec);garment(col,rig,spec)
 shape(col,'Panel',(x,.65,1.3),(4.95,.1,3.1),slate)
 shape(col,'Floor',(x,0,-.05),(4.95,3,.1),slate)
 shape(col,'Strip',(x-.41,.56,1.6),(.007,.04,1.2),line)
 lamp(col,'Key',(x-.65,-1.31,2.34),(x,0,1.6),(1,.84,.71),87,.92)
 lamp(col,'Fill',(x+1,-1,1.72),(x,0,1.6),(.64,.88,1),51,1.09)
 lamp(col,'Rim',(x+.42,.37,2.15),(x,0,1.6),(.39,.83,1),59,.43)
 close_view(col,rig,info);cam=A.objects['Portrait / '+name];cam.data.ortho_scale=.828;cam.location.z-=.05
 cam['Idle frame']=first
 mark=sc.timeline_markers.new(name,frame=first);mark.camera=cam
 key=f'{i+24:02d}_'+hashlib.sha256(info['line'].encode()).hexdigest()[:14]
 path=HERE/'voices19'/(key+'.mp3');record=timing[key];start=first+7
 audio=stage.new_sound(name,str(path),1,start)
 audio.sound.name=name;audio.volume=.86
 end=max(audio.frame_final_end,start+math.ceil(record['duration']*24))+13
 rig.animation_data_clear();track=rig.animation_data_create().nla_tracks.new()
 for tag,act in clips.items():
  copy=act.copy();copy.name=name+' / '+tag;copy.use_fake_user=True
  if tag=='Talk':
   strip=track.strips.new('Caller',first,copy);strip.repeat=(end-first)/(copy.frame_range[1]-copy.frame_range[0]);strip.extrapolation='NOTHING';strip.blend_in=5;strip.blend_out=7
 peak=0;sample=first
 for frame in range(first,end+1):
  jaw,close,wide,rounding=viseme(record,(frame-start)/24)
  if jaw>peak:peak=jaw;sample=frame
  active=max(0,min(1,(frame-first)/6,(end-frame)/8));t=(frame-first)/24
  blink=min(abs(frame-first-55-i),abs(frame-end+31),abs(frame-first-138-i*3))
  for tag,value in [('JawOpen',jaw),('Smile',active*(.047+.25*wide)),('Blink',max(0,1-blink/2.85)),('BrowRaise',(.105+.19*jaw+.073*math.sin(2*t))*active),('Round',rounding),('Wide',wide)]:
   shape_key=body.data.shape_keys.key_blocks[tag];shape_key.value=value;shape_key.keyframe_insert('value',frame=frame)
  drive.default_value=.92+4.43*jaw;drive.keyframe_insert('default_value',frame=frame)
 frames.append((name,first,sample));cam['Vowel frame']=sample
 sheet.write(f'{first:04}   {name}   /   {spec["role"]}\n{info["line"]}\n\n');first=end+1
for arm,body,clips in resources.values():
 A.objects.remove(body,do_unlink=True);A.objects.remove(arm,do_unlink=True)
for snd in A.sounds:snd.pack()
sc.frame_end=first-1;sc.frame_set(frames[0][2])
for screen in A.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.type='SOLID';sp.shading.color_type='TEXTURE'
bpy.ops.file.pack_all();bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(out));sc=bpy.context.scene
assert len(A.sounds)==6 and all(s.packed_file for s in A.sounds)
assert sum(1 for x in A.images if x.packed_file)>=15
for i,(name,start,frame) in enumerate(frames):
 sc.frame_set(frame);key=A.objects['Actor / '+name].data.shape_keys.key_blocks
 assert sc.camera.name=='Portrait / '+name and key['JawOpen'].value>.34 and len(key)==8
 assert len(A.objects['Rig / '+name].pose.bones)==23
 assert A.objects['Actor / '+name]['Mapped vertices']>1000
 if '--proof' in args:
  sc.render.resolution_x=464;sc.render.resolution_y=456;sc.camera.data.ortho_scale=.58;sc.cycles.samples=3
  sc.render.filepath=f'/tmp/actor21_{i}.png';bpy.ops.render.render(write_still=True)
print('PASS',frames,sc.frame_end)
