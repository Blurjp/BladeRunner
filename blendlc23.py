"""Assemble Lantern Court with the apartment textures and the interactive props GLB.
See blendlc23.md for the reproducible commands. Blender 4.3.2, stock installation.
"""
from pathlib import Path
import bpy,sys,json,math,argparse,numpy as np
from mathutils import Vector
cli=argparse.ArgumentParser()
cli.add_argument('--geometry',default='/tmp/Lantern_Interior23.json')
cli.add_argument('--props',default='/tmp/Lantern_Props_V23.glb')
cli.add_argument('--out',default='/tmp/Lantern_Court_V23.blend')
cli.add_argument('--plates',default=str(Path(__file__).resolve().parent/'visuals23'))
cli.add_argument('--draft',action='store_true')
cli.add_argument('--check',action='store_true')
cli.add_argument('--render')
cli.add_argument('--width',type=int,default=900)
cli.add_argument('--samples',type=int,default=8)
cli.add_argument('--frame',type=int,default=1)
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
D=bpy.data
def check():
 sc=bpy.context.scene
 assert len(sc.timeline_markers)==7
 obj=[o for o in sc.objects if o.type=='MESH']
 assert len(obj)>140
 assert len([o for o in sc.objects if o.type=='LIGHT'])>=8
 assert all(i.packed_file for i in D.images if i.type=='IMAGE' and i.source=='FILE')
 assert all(D.collections.get(k) is not None for k in ['11 / Windows','12 / Practical lights','13 / Cameras','14 / Hero objects'])
 assert len(D.collections['14 / Hero objects'].all_objects)>10
 for f in [1,51,96,145,180,203,240]:
  sc.frame_set(f);assert sc.camera is not None and sc.camera.type=='CAMERA'
  assert all(math.isfinite(a) for o in obj for a in o.location)
 sc.frame_set(1)
 print('Verified',len(obj),'meshes,',sum(len(o.data.polygons) for o in obj),'polygons,',len([i for i in D.images if i.packed_file]),'images,',len(D.lights),'lights',flush=True)
 return sc
if args.check:
 check()
 if not args.render:sys.exit(0)
def proof():
 sc=bpy.context.scene;sc.frame_set(args.frame)
 sc.render.resolution_x=args.width;sc.render.resolution_y=round(args.width*9/16)
 sc.cycles.samples=args.samples;sc.cycles.use_denoising=False;sc.cycles.use_adaptive_sampling=False
 sc.render.filepath=args.render
 sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=96
 bpy.ops.render.render(write_still=True)
if args.check:
 proof()
 sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.name='THE EBB LINE  /  Lantern Court'
sc.render.engine='CYCLES';sc.render.resolution_x=1920;sc.render.resolution_y=1080;sc.render.resolution_percentage=100
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.fps=24;sc.frame_start=1;sc.frame_end=240
sc.cycles.samples=64;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2;sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
sc.cycles.sample_clamp_indirect=1.7;sc.cycles.use_light_tree=True;sc.view_settings.exposure=.32
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.world=D.worlds.new('Harbor sky');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.059,.114,.152,1.)
def collection(tag):
 if tag in D.collections:return D.collections[tag]
 c=D.collections.new(tag);sc.collection.children.link(c);return c
bay=collection('11 / Windows')
fixtures=collection('12 / Practical lights')
cameras=collection('13 / Cameras')
props=collection('14 / Hero objects')
def place(o,c):
 for old in list(o.users_collection):old.objects.unlink(o)
 c.objects.link(o);return o
def pct(pos):return Vector((pos[0],-pos[2],pos[1]))
def image(n):
 p=Path(args.plates)/f'{n}.png'
 if not p.exists():p=p.with_suffix('.jpg')
 i=D.images.load(str(p),check_existing=True)
 if not i.packed_file:i.pack()
 return i
def make(tag,color=(.4,.4,.4),rough=.48,metal=0):
 mat=D.materials.new(tag);mat.use_nodes=True;mat.diffuse_color=(*color,1)
 nt=mat.node_tree;bs=nt.nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 return mat
def shader(mat):return mat.node_tree.nodes['Principled BSDF']
def animate(data,prop,keys):
 for f,v in keys:
  setattr(data,prop,v)
  data.keyframe_insert(data_path=prop,frame=f)
def bulbs(strength):return [(1,strength),(92,strength),(97,.02),(154,.02),(171,strength*.55),(240,strength*.55)]
def alert(strength,i):
 return [(1,.012),(102+6*i,.012),(110+6*i,strength),(147,strength),(164,.012),(240,.012)]
def material(q):
 name='Apt / '+q['kind']
 if D.materials.get(name):return D.materials[name]
 mat=make(name,rough=q.get('rough',.48),metal=q.get('metal',0))
 nt=mat.node_tree;bs=shader(mat)
 vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Patina';vc.location=(-855,326)
 attr=vc.outputs[0]
 if q['plate']:
  im=nt.nodes.new('ShaderNodeTexImage');im.image=image(q['plate']);im.location=(-847,122)
  mul=nt.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.location=(-369,219)
  nt.links.new(attr,mul.inputs[1]);nt.links.new(im.outputs[0],mul.inputs[2]);attr=mul.outputs[0]
  if q['plate']<=5:
   bump=nt.nodes.new('ShaderNodeBump');bump.location=(-369,-91)
   bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.005
   nt.links.new(im.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
 if q['kind']=='Velvet':
  bs.inputs['Sheen Weight'].default_value=.27
  n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=155;n.location=(-661,-57)
  b=nt.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.0018;b.inputs['Strength'].default_value=.3;b.location=(-385,-124)
  nt.links.new(n.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],bs.inputs['Normal'])
 nt.links.new(attr,bs.inputs['Base Color'])
 if q['kind']=='Luminous':
  nt.links.new(attr,bs.inputs['Emission Color'])
  animate(bs.inputs['Emission Strength'],'default_value',bulbs(4.7))
 return mat

for q in json.loads(Path(args.geometry).read_text()):
 tag=q['zone'][5:]+' • '+q['kind']
 xyz=np.array(q['position'],'f').reshape(-1,3)[:,[0,2,1]]*[1,-1,1]
 n=np.array(q['normal'],'f').reshape(-1,3)[:,[0,2,1]]*[1,-1,1]
 uv=np.array(q['uv'],'f').reshape(-1,2)
 ix=np.array(q['index'],'i').reshape(-1,3)
 origin=(xyz.max(axis=0)+xyz.min(axis=0))*.5
 g=D.meshes.new(tag);g.from_pydata((xyz-origin).tolist(),[],ix.tolist());g.update()
 g.polygons.foreach_set('use_smooth',np.ones(len(ix),dtype=bool))
 g.normals_split_custom_set_from_vertices(n.tolist())
 rgba=np.ones((len(xyz),4),'f');rgba[:,:3]=np.array(q['color'],'f').reshape(-1,3)
 g.color_attributes.new(name='Patina',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',rgba.ravel())
 g.uv_layers.new(name='Grain').data.foreach_set('uv',uv[ix.ravel()].ravel())
 g.materials.append(material(q))
 o=D.objects.new(tag,g);collection(q['zone']).objects.link(o);o.location=origin
# The exterior in Blender is a photographic backing behind a modeled bay.
brass=make('Worn bronze',(.38,.196,.072),.36,.74)
steel=make('Petroleum enamel',(.033,.062,.075),.3,.52)
black=make('Insulated cable',(.008,.012,.014),.49,.11)
ceramic=make('Bakelite',(.16,.034,.011),.305,.19)
def thing(o,tag,m):
 o.name=tag;o.data.materials.append(m);place(o,bay);return o
def box(tag,pos,size,m,bevel=.004):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pct(pos))
 o=thing(bpy.context.object,tag,m)
 ox,oy,oz=size
 for v in o.data.vertices:
  v.co.x*=ox;v.co.y*=oz;v.co.z*=oy
 if bevel:
  b=o.modifiers.new('Broken edge','BEVEL');b.width=bevel;b.segments=2
 return o
def cyl(tag,pos,diameter,height,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=diameter/2,depth=height,location=pct(pos))
 o=thing(bpy.context.object,tag,m)
 for f in o.data.polygons:f.use_smooth=abs(f.normal.z)<.1
 return o
box('Enamel ledge',(0,.699,-4.71),(11.16,.122,.58),steel)
box('Ledge trim',(0,.728,-4.412),(11.16,.02,.014),brass)
for j in range(-3,4):
 x=1.84*j
 box('Sash',(x,2.006,-4.989),(.078,2.84,.106),steel)
 box('Rubber',(x,2.006,-4.933),(.031,2.84,.015),black)
 for s in [-1,1]:
  box('Trim',(x+.039*s,2.006,-4.96),(.009,2.84,.065),brass,.002)
for y,h in [(.62,.103),(2.98,.053),(3.341,.14)]:
 box('Transom',(0,y,-4.995),(11.14,h,.133),steel)
 box('Seal',(0,y-.022,-4.915),(11.14,.012,.037),brass,.002)
for j in range(5):
 b=box('Open blind',(0,3.13+j*.049,-4.89),(11.1,.021,.174),steel,.001)
 b.rotation_euler[0]=.24
for i,s in enumerate([-1,1]):
 x,z=3.25*s,-4.68
 for y,w,h,m in [(.777,.391,.034,steel),(.81,.349,.049,brass),(.857,.332,.054,steel),(.896,.281,.026,brass),(1.232,.311,.049,brass),(1.264,.345,.027,steel),(1.296,.24,.044,steel),(1.327,.174,.026,brass),(1.36,.109,.058,steel)]:
  cyl('Lamp / housing',(x,y,z),w,h,m)
 lens=make('West pilot' if i==0 else 'East pilot',(.201,.008,.003),.184,.32)
 bs=shader(lens)
 bs.inputs['Emission Color'].default_value=(1,.023,.003,1)
 animate(bs.inputs['Emission Strength'],'default_value',alert(23,i))
 cyl('Fresnel',(x,1.054,z),.244,.303,lens)
 for j in range(12):cyl('Lens rib',(x,.916+j*.025,z),.25,.005,ceramic)
 for j in range(7):
  a=math.tau*j/7
  cyl('Lens guard',(x+math.sin(a)*.141,1.06,z+math.cos(a)*.141),.012,.343,brass if j%2 else steel)
 box('Switch plate',(x-s*.235,.784,z+.033),(.141,.044,.159),black)
 cyl('Lever',(x-s*.235,.843,z+.046),.029,.078,brass)
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,9.32,1.18),rotation=(math.pi/2,0,0))
sky=make('Slate Wharf / background')
p=thing(bpy.context.object,'View over the locks',sky)
p.scale=(12,6.75,1);p.visible_shadow=False;p.visible_diffuse=False
nt=sky.node_tree;bs=shader(sky)
bs.inputs['Base Color'].default_value=(0,0,0,1)
bs.inputs['Emission Strength'].default_value=1.32
t=nt.nodes.new('ShaderNodeTexImage');t.image=image(0);t.location=(-640,180)
nt.links.new(t.outputs[0],bs.inputs['Emission Color'])
# Keyframes are authored on practical intensity, leaving the skyline visible.
def lamp(tag,pos,target,color,power,width,height=0,mode='home',index=0):
 kind='AREA' if target is not None else 'POINT'
 data=D.lights.new(tag,kind);data.color=color;data.energy=power
 o=D.objects.new(tag,data);fixtures.objects.link(o);o.location=pct(pos)
 if kind=='AREA':
  data.shape='RECTANGLE';data.size=width;data.size_y=height if height else width
  o.rotation_euler=(pct(target)-o.location).to_track_quat('-Z','Y').to_euler()
 else:data.shadow_soft_size=width
 if mode=='home':animate(data,'energy',bulbs(power))
 if mode=='alert':animate(data,'energy',alert(power,index))
 return o
lamp('Amber table pool',(0,2.201,-.6),(0,.7,-.6),(1,.538,.264),154,1.61,.284)
lamp('Kitchen lights',(-5.106,2.01,-1),(-5.367,.925,-1),(1,.624,.348),61,2.51,.19)
lamp('Tape reader',(5.021,1.606,-1.406),(5.3,.839,-1.13),(1,.603,.284),27,.33,.192)
for s in [-1,1]:
 lamp('Wall sconce',(s*5.55,2.37,1.015),None,(1,.47,.202),27,.25)
 lamp('Entry light',(s*1.5,2.08,4.57),None,(1,.48,.239),13,.187)
lamp('Rain over Slate Wharf',(-1.3,2.29,-5.34),(0,.82,-.52),(.38,.669,1),483,9.52,2.01,'sky')
lamp('Ferry wake',(4.23,2.91,-5.48),(1.216,.73,-1.14),(.246,.849,1),165,2.09,.51,'sky')
for i,s in enumerate([-1,1]):
 lamp('Window '+str(i+1),(s*3.25,1.077,-4.474),None,(1,.018,.002),14,.05,mode='alert',index=i)
def focus(frame,label,pos,target,lens,fstop=5.6):
 cam=D.cameras.new(label);cam.lens=lens;cam.sensor_width=36
 o=D.objects.new(label,cam);o.location=pct(pos)
 delta=pct(target)-o.location
 o.rotation_euler=delta.to_track_quat('-Z','Y').to_euler()
 cam.clip_start=.011;cam.clip_end=160
 cam.dof.use_dof=True;cam.dof.focus_distance=delta.length
 cam.dof.aperture_fstop=fstop;cam.dof.aperture_blades=7
 cameras.objects.link(o);sc.timeline_markers.new(label,frame=frame).camera=o
 if frame==1:sc.camera=o
focus(1,'01 / The old apartment',(1.67,1.556,3.47),(-.4,1.261,-.59),19)
focus(41,'02 / A second cup',(-4.068,1.665,-1.063),(-5.4,1.079,-1),42)
focus(59,'03 / Night call',(4.485,1.486,-2.065),(5.22,.978,-2.09),38)
focus(76,'04 / What was recorded',(4.231,1.366,-1.027),(5.32,1.099,-1.1),39)
focus(98,'05 / Both windows',(-.612,1.286,3.626),(.074,1.351,-.59),19)
focus(166,'06 / The photograph',(-.57,1.541,-.108),(-.54,.824,-.58),42)
focus(201,'07 / What was kept',(.596,1.396,.224),(.56,.97,-.632),44)
if not args.draft:
 path=Path(args.props)
 assert path.exists(),path
 before=set(sc.objects)
 v=bpy.context.view_layer;v.active_layer_collection=v.layer_collection.children[props.name]
 bpy.ops.import_scene.gltf(filepath=str(path),import_pack_images=True)
 decor=set(sc.objects)-before
 for o in decor:
  if props in o.users_collection:continue
  if o.type=='MESH':
   place(o,props)
  elif o.type=='EMPTY':place(o,props)
 print('Imported',len(decor),'prop parts')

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
guidePass.location=(-739,-229);layers.location=(-1030,0)
tree.links.new(layers.outputs['DiffCol'],guidePass.inputs[1]);tree.links.new(layers.outputs['Normal'],guidePass.inputs[2])
soft=tree.nodes.new('CompositorNodeBilateralblur');soft.location=(-510,-146)
soft.iterations=1;soft.sigma_color=.085;soft.sigma_space=1.43
tree.links.new(layers.outputs[0],soft.inputs[0]);tree.links.new(guidePass.outputs[0],soft.inputs[1])
mix=tree.nodes.new('CompositorNodeMixRGB');mix.inputs[0].default_value=.81;mix.location=(-251,0)
tree.links.new(layers.outputs[0],mix.inputs[1]);tree.links.new(soft.outputs[0],mix.inputs[2])
tree.links.new(mix.outputs[0],glare.inputs[0]);tree.links.new(glare.outputs[0],output.inputs[0])
guide=D.texts.new('00 / Lights and close-ups')
guide.write('THE EBB LINE    /    LANTERN COURT    /    23\n\n')
guide.write('Set study without actors. The seven keyed cameras cover the apartment, tea, phone, tape, signal lamps, photograph and rings. Choose Rendered mode for practical lighting.\n\n')
guide.write('The handheld objects are grouped by their original pivots in 14 / Hero objects. The apartment has editable meshes split by finish and location. The harbor outside the modeled window is a single photographic backing. The game has live rain, moving boats and reflections.\n')
for s in bpy.context.screen.areas:
 if s.type=='VIEW_3D':
  sp=s.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
  sp.shading.color_type='TEXTURE';sp.clip_start=.012
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
if not args.draft:check()
sc.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=args.out,compress=True)
if args.render:proof()
