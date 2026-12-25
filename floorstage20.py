"""Build and check the editable Snow Lake stage, with no runtime code embedded.
blender -t 2 -b --factory-startup --python-exit-code 1 -P floorstage20.py -- /tmp/Snow_Lake_V20.blend
Blender 4.3+, Pillow, Node and the same three dependency as the game.
"""
from pathlib import Path
from mathutils import Matrix,Vector
import json,bpy,math,subprocess,tempfile,sys,base64
from PIL import Image,ImageDraw,ImageFont
here=Path(__file__).resolve().parent
out=Path(sys.argv[sys.argv.index('--')+1]).resolve() if '--' in sys.argv else here/'Snow_Lake_V20.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='Snow Lake   /   Interior stages'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=64
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=4
scene.cycles.caustics_reflective=False
scene.cycles.caustics_refractive=False
scene.cycles.sample_clamp_indirect=3
import _cycles
scene.cycles.use_denoising=bool(getattr(_cycles,'with_openimagedenoise',False))
if not scene.cycles.use_denoising:scene.cycles.samples=144
scene.render.threads_mode='FIXED'
scene.render.threads=2
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.render.fps=24
scene.frame_start=1
scene.frame_end=6
scene.world=bpy.data.worlds.new('Snow Lake  /  Blue hour')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background']
sky.inputs[0].default_value=(.072,.116,.168,1)
sky.inputs[1].default_value=.54
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium Low Contrast'
scene.view_settings.exposure=.03
# Soft lens glints preserve the practical lighting without importing screen-space sprites.
scene.use_nodes=True
cn=scene.node_tree
layers=cn.nodes.get('Render Layers')
outnode=cn.nodes.get('Composite')
glow=cn.nodes.new('CompositorNodeGlare')
glow.glare_type='FOG_GLOW';glow.quality='HIGH';glow.threshold=1.1;glow.size=7;glow.mix=-.67
glow.location=(240,20);outnode.location=(530,20)
cn.links.new(layers.outputs['Image'],glow.inputs['Image']);cn.links.new(glow.outputs[0],outnode.inputs[0])
# These are rasterized with the canvas proportions, headings and palette of the live signs.
def paint_sign(p,label):
 im=Image.new('RGB',(1000,420),label['bg'])
 d=ImageDraw.Draw(im)
 d.rectangle((12,12,988,408),outline=label['ink'],width=5)
 for text,pt,center,width,style in zip(label['lines'],[195,53],[174,340],[915,890],['DejaVuSans-Bold.ttf','DejaVuSansMono-Bold.ttf']):
  try:f=ImageFont.truetype(style,pt)
  except OSError:f=ImageFont.load_default(size=pt)
  x,y,r,b=f.getbbox(text)
  g=Image.new('RGBA',(max(1,r-x+6),max(1,b-y+6)))
  ImageDraw.Draw(g).text((3-x,3-y),text,font=f,fill=label['ink'])
  if g.width>width:g=g.resize((width,g.height),Image.Resampling.LANCZOS)
  at=((1000-g.width)//2,center-g.height//2)
  im.paste(g,at,g)
 for y in range(0,420,7):ImageDraw.Draw(im,'RGBA').rectangle((0,y,999,y+1),fill=(0,0,0,45))
 im.save(p)
images={}
def tex_for(item,folder):
 label=item.get('label')
 key=item.get('image') or 'Sign '+str(len(images))+' '+label['lines'][0]
 if key in images:return images[key]
 if label:
  key=key.replace('/','-');path=folder/(key+'.png')
  paint_sign(path,label)
 else:
  if key.startswith('plate'):
   i=int(key[5:])
   title=raw['rooms'][i%6]['name']+(' - city' if i<6 else ' - alcove')
   blob=plates[i].split(',',1)[1]
  else:
   title='Tiled deck '+key[4:];blob=decks[key[4:]]
  path=folder/(title+'.jpg')
  path.write_bytes(base64.b64decode(blob))
 im=bpy.data.images.load(str(path));im.pack()
 im.filepath='//textures/'+path.name
 images[key]=im
 return im
COLORS={'e0d9c1':'Ivory','849098':'Nickel','b57a44':'Brass','303b40':'Brushed steel','10181e':'Black enamel',
        '633b2c':'Dark oak','662534':'Velvet','35857b':'Marine green','385e45':'Foliage','ffe5bb':'Lamp glass'}
def material(row,folder):
 tex=tex_for(row,folder) if 'image' in row or 'label' in row else None
 is_sign='label' in row
 is_deck=row.get('image','').startswith('deck')
 lit=row['lit']
 name=tex.name.split('.')[0] if tex else ('Glow ' if lit else 'Finish ')+COLORS.get(row['code'],'#'+row['code'])
 m=bpy.data.materials.new(name)
 m.diffuse_color=color=(*row['rgb'],1)
 m.use_nodes=True
 nt=m.node_tree;nodes=nt.nodes;connect=nt.links.new
 bs=nodes.get('Principled BSDF');ip=bs.inputs
 ip['Base Color'].default_value=color
 ip['Metallic'].default_value=row['metal']
 ip['Roughness'].default_value=.192 if is_deck else row['rough']
 m.roughness=ip['Roughness'].default_value;m.metallic=row['metal']
 if is_deck:
  ip['Coat Weight'].default_value=.61
  ip['Coat Roughness'].default_value=.092
 if tex:
  node=nodes.new('ShaderNodeTexImage');node.image=tex;node.location=(-920,210)
  rgb=nodes.new('ShaderNodeMixRGB');rgb.blend_type='MULTIPLY';rgb.location=(-505,240)
  rgb.inputs[0].default_value=1
  rgb.inputs[2].default_value=color
  connect(node.outputs[0],rgb.inputs[1]);connect(rgb.outputs[0],ip['Base Color'])
  if is_deck:
   bump=nodes.new('ShaderNodeBump');bump.location=(-479,-130)
   bump.inputs['Strength'].default_value=.37;bump.inputs['Distance'].default_value=.018
   connect(node.outputs[0],bump.inputs['Height']);connect(bump.outputs[0],ip['Normal'])
   connect(rgb.outputs[0],ip['Emission Color'])
  else:node.extension='EXTEND'
 if lit:
  # Practical panels light the camera and reflections. Physical fixtures have their own area/point lights.
  nodes.remove(bs)
  emit=nodes.new('ShaderNodeEmission');emit.location=(-60,100)
  emit.inputs[0].default_value=color
  emit.inputs[1].default_value=(1.07 if is_sign else .72) if tex else 1.42
  if tex:connect(rgb.outputs[0],emit.inputs[0])
  connect(emit.outputs[0],nodes['Material Output'].inputs['Surface'])
  if hasattr(m.cycles,'emission_sampling'):m.cycles.emission_sampling='NONE'
 else:
  if not tex:ip['Emission Color'].default_value=color
  ip['Emission Strength'].default_value=.168 if not is_deck else .205
  if hasattr(m.cycles,'emission_sampling'):m.cycles.emission_sampling='NONE'
 if tex:nodes.active=node
 return m
with tempfile.TemporaryDirectory() as t:
 folder=Path(t);src=folder/'stage.json'
 subprocess.run(['node','--v8-pool-size=1',str(here/'floorstage20.mjs'),str(src)],check=True)
 raw=json.loads(src.read_text())
 plates=json.loads((here/'plates20.json').read_text())
 decks=json.loads((here/'panels13.json').read_text())
 mats=[material(row,folder) for row in raw['materials']]
 del plates,decks
def triples(data):return zip(*[iter(data)]*3)
def xyz(vec):return vec[0],-vec[2],vec[1]
axis=Matrix.Rotation(math.pi/2,4,'X')
inverse=axis.inverted()
def matrix(data):
 return Matrix([data[i:i+4] for i in range(0,16,4)]).transposed()
links={}
def geometry(i,j):
 if (i,j) in links:return links[i,j]
 item=raw['meshes'][i];sh=raw['materials'][j]
 g=bpy.data.meshes.new(item['name']+' - '+mats[j].name)
 g.from_pydata([xyz(a) for a in triples(item['p'])],[],list(triples(item['idx'])))
 g.update()
 uv=g.uv_layers.new(name='Game UV')
 sx,sy=sh.get('repeat',[1,1])
 for loop in g.loops:
  a=2*loop.vertex_index
  uv.data[loop.index].uv=item['uv'][a]*sx,item['uv'][a+1]*sy
 g.materials.append(mats[j])
 for face in g.polygons:face.use_smooth=True
 g.normals_split_custom_set_from_vertices([xyz(a) for a in triples(item['n'])])
 links[i,j]=g
 return g
def collection(title,parent):
 c=bpy.data.collections.new(title);parent.children.link(c);return c
def put(title,data,coll):
 o=bpy.data.objects.new(title,data);coll.objects.link(o);return o
def fixture(coll,label,kind,at,rgb,watts,size):
 f=bpy.data.lights.new(label,kind);f.color=rgb;f.energy=watts
 if kind=='POINT':f.shadow_soft_size=size
 else:f.shape='DISK';f.size=size
 o=put(label,f,coll);o.location=at
 return o
def group_for(it,k):
 x,y,z=it['m'][12:15]
 m=raw['materials'][it['mat']]
 if 'label' in m:return 'Signage'
 if m.get('image','').startswith('plate'):return 'Window and wall plates'
 if it['train']:return 'Train 09'
 if m.get('image','').startswith('deck'):return 'Structure'
 if abs(x)>9.47 or abs(z)>7.63:return 'Structure'
 if k==0:
  if y>4.3:return 'Overhead fixtures'
  if z<-2.27:return 'Bedroom' if x>0 else 'Writing desk'
  if z<1.42 and abs(x)<2 or -2.27<=z<-1.49:return 'Stairs and mezzanine'
  return 'Kitchen' if x>0 else 'Living room'
 if k==1:
  if y>4.78:return 'Ceiling panels'
  if z<-6.05 or abs(x)>4.11:return 'Storage and carts'
  return 'Operating table' if y<2.5 else 'Surgical lights'
 if k==2:
  if abs(x)<4.09 and y>3.22:return 'Chandelier'
  if z<-3.14 and abs(x)<4.92:return 'Bar and back bar'
  return 'Lounges' if y<3.5 else 'Vault and drapes'
 if k==3:
  if abs(x)<2.38 or y>3.93:return 'Street and festoons'
  return ('West' if x<0 else 'East')+(' stall A' if z<0 else ' stall B')
 if k==4:
  if y>4.02:return 'Canopy'
  return 'Track and barrier' if z<-2.98 else 'Platform'
 if y>4.13:return 'Acoustics and spots'
 if z>=1.42:return 'Auditorium'
 if abs(x)>4.01:return 'Tape and mixing consoles'
 return 'Sound stage'
stats=[]
for room in raw['rooms']:
 k=room['i'];tag='%02d'%(k+1);title=room['name']
 location=Vector(((k%3)*60,(k//3)*58,0))
 coll=collection(tag+'   '+title+'   /   Level '+room['level'],scene.collection)
 coll.color_tag='COLOR_0'+str([2,4,3,1,5,6][k])
 groups={};count={}
 def child(section):
  if section not in groups:groups[section]=collection(tag+'   '+section,coll)
  return groups[section]
 rig=child('Lighting and camera')
 cam=bpy.data.cameras.new(title+' - Arrival')
 cam.type='PERSP';cam.sensor_fit='VERTICAL';cam.sensor_height=24
 cam.lens=12/math.tan(math.radians(room['fov'])/2)
 cam.clip_start=.055;cam.clip_end=151
 cam.passepartout_alpha=1;cam.display_size=.46
 shot=put(tag+'   '+title+'   /   Arrival',cam,rig)
 shot.matrix_world=Matrix.Translation(location)@axis@matrix(room['cam'])
 marker=scene.timeline_markers.new(tag+' '+title,frame=k+1)
 marker.camera=shot
 if k==0:scene.camera=shot
 train=None
 if k==4:
  train=put('09   Meridian train   /   Set position',None,child('Train 09'))
  train.empty_display_type='PLAIN_AXES';train.empty_display_size=.54;train.location=location+Vector((0,6.36,0))
 faces=0
 for it in room['objects']:
  data=geometry(it['geo'],it['mat'])
  section=group_for(it,k)
  count[section]=count.get(section,0)+1
  o=put('%s  %s  %03d  /  %s'%(tag,section,count[section],data.name),data,child(section))
  model=axis@matrix(it['m'])@inverse
  if it['train']:
   o.parent=train
   model.translation-=Vector((0,6.36,0))
  else:model.translation+=location
  o.matrix_basis=model
  if raw['materials'][it['mat']]['lit']:
   o.visible_shadow=False
   o.visible_diffuse=False
  faces+=len(data.polygons)
 for idx,l in enumerate(room['lights']):
  f=fixture(rig,tag+'  Practical %02d'%(idx+1),'POINT',location+Vector(xyz(l['xyz'])),l['rgb'],l['watts']*math.tau*1.85,.34)
  f.data.use_custom_distance=True;f.data.cutoff_distance=l['reach']
  # Only the physical emitting surfaces should appear in the glazed floor.
  f.visible_glossy=False
 # The browser uses hemisphere illumination and a pre-filtered sky probe.
 # Two broad sources approximate the same sky fill within each enclosed set.
 for n,s in enumerate([-1,1]):
  sky=room['sky']
  ht=[4.82,4.25,5.72,6.13,5.07,5.23][k]
  src=location+Vector((s*3.4,1.8 if n else -2.8,ht))
  soft=fixture(rig,tag+'  Sky softbox '+str(n+1),'AREA',src,sky['rgb'],176*sky['strength'],7.42)
  soft.visible_glossy=False
 info=(title,len(room['objects']),faces)
 stats.append(info)
 print('ASSEMBLED',info,flush=True)
note=bpy.data.texts.new('START HERE - Snow Lake')
note.write("""SNOW LAKE   /   V20    —    ENVIRONMENT STAGES

Select a frame from 1 to 6 to switch the active camera. Press NumPad 0 for camera view.
Every frame selects one set in a shared scene. Each metre corresponds to one game unit.
Use the Outliner to isolate a room or move a group of furnishings. To edit the shape
of just one linked primitive, first make its object data single-user.

""")
for k,(title,num,faces) in enumerate(stats):note.write('%d    %-22s  %4d parts    %6d triangles\n'%(k+1,title,num,faces))
note.write("""
Geometry, deck UVs, window views and the camera come from the live Snow Lake sets.
Materials use Blender shading and practical lights. Reflections use Cycles. All
textures are packed, including new rasterizations of the original sign layouts.
The train, sliding doors, studio reels, surgical monitors and mixer displays
are frozen at the arrival pose. The Meridian train has a shared positioning empty.
Game-only character rigs, UI, weather sprites, projected marks and gameplay are omitted.
""")
scene.frame_set(1)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  s=area.spaces.active
  s.overlay.show_overlays=False
  s.shading.type='SOLID';s.shading.color_type='TEXTURE'
  s.region_3d.view_perspective='CAMERA';s.region_3d.view_camera_zoom=13
  s.clip_end=300
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(out),load_ui=False)
scene=bpy.context.scene
assert len(scene.collection.children)==6 and len(bpy.data.cameras)==6
assert len(scene.timeline_markers)==6
for k,c in enumerate(scene.collection.children):
 assert sum(o.type=='MESH' for o in c.all_objects)==stats[k][1]
 scene.frame_set(k+1)
 assert scene.camera and scene.camera.name.startswith('%02d'%(k+1))
 assert scene.camera in list(c.all_objects)
 assert any(o.type=='LIGHT' for o in c.all_objects)
 assert all(math.isfinite(v) for o in c.all_objects for row in o.matrix_world for v in row)
external=[i for i in bpy.data.images if i.source=='FILE']
assert len(external)==len(images) and all(x.packed_file and x.size[0]>0 for x in external)
print('VERIFIED Snow Lake',len(external),'packed images',sum(i[1] for i in stats),'meshes',sum(i[2] for i in stats),'triangles',flush=True)
if '--probe' in sys.argv:
 scene.render.resolution_percentage=20
 scene.cycles.samples=3;scene.cycles.use_denoising=False
 scene.render.image_settings.file_format='JPEG'
 for k in [1,4,5,2,3,6]:
  scene.frame_set(k)
  scene.render.filepath=str(out.parent/('snow_probe_%d.jpg'%k))
  bpy.ops.render.render(write_still=True)
