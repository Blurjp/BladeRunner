"""Build and check the six editable sets for The Empty Mile, with no runtime code embedded.
blender -t 2 -b --factory-startup --python-exit-code 1 -P nightstage21.py -- /tmp/The_Empty_Mile_V21.blend
Blender 4.3+, Pillow, Node and the same three dependency as the game.
"""
from pathlib import Path
from mathutils import Matrix,Vector
import json,bpy,math,subprocess,tempfile,sys,base64
from PIL import Image,ImageDraw,ImageFont,ImageStat
import hashlib
here=Path(__file__).resolve().parent
out=Path(sys.argv[sys.argv.index('--')+1]).resolve() if '--' in sys.argv else here/'The_Empty_Mile_V21.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='The Empty Mile   /   Interior stages'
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
scene.render.film_transparent=False
scene.frame_start=1
scene.frame_end=6
scene.world=bpy.data.worlds.new('The Empty Mile  /  Blue hour')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background']
sky.inputs[0].default_value=(.072,.116,.168,1)
sky.inputs[1].default_value=.34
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
glow.location=(755,20);outnode.location=(1005,20)
# Reuse the atmosphere in each set with the native Mist pass. The frame keys
# match the six camera markers, so no script or driver needs to run at load.
scene.view_layers[0].use_pass_mist=True
mist=scene.world.mist_settings
mist.start=0;mist.depth=47;mist.falloff='QUADRATIC'
density=cn.nodes.new('CompositorNodeMath')
density.location=(160,-184);density.operation='MULTIPLY_ADD';density.use_clamp=True
density.inputs[2].default_value=.065
density.label='Haze density by shot'
fog=cn.nodes.new('CompositorNodeMixRGB');fog.location=(465,20)
fog.label='Weather tint by shot'
cn.links.new(layers.outputs['Mist'],density.inputs[0]);cn.links.new(density.outputs[0],fog.inputs[0])
cn.links.new(layers.outputs['Image'],fog.inputs[1])
cn.links.new(fog.outputs[0],glow.inputs['Image']);cn.links.new(glow.outputs[0],outnode.inputs[0])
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
# Fully portable packed images. No generation step from an earlier release is needed.
images={}
def pack(key,path,title):
 if key in images:return images[key]
 im=bpy.data.images.load(str(path))
 assert im.size[0]>0 and im.size[1]>0,str(path)
 im.name=title
 im.pack()
 im.filepath='//textures/'+title+path.suffix
 images[key]=im
 return im
def plate(i):
 room=raw['rooms'][i%6]
 title=room['name']+' - '+['Panorama','Mural',room['clue'],'Cover reference'][i//6]
 return pack('plate'+str(i),here/'visuals21'/(str(i)+'.jpg'),title)
def tex_for(item,folder):
 label=item.get('label')
 if label:
  key=tuple([*label['lines'],label['ink'],label['bg']])
  if key in images:return images[key]
  name=('Sign '+str(len(images))+' '+label['lines'][0]).replace('/','-')
  path=folder/(name+'.png')
  paint_sign(path,label)
  return pack(key,path,name)
 key=item['image']
 if key.startswith('plate'):return plate(int(key[5:]))
 if key.startswith('deck'):return pack(key,here/'maps'/(key[4:]+'.jpg'),'Tiled deck '+key[4:])
 raise ValueError('Unmapped texture '+key)
COLORS={'e0d9c1':'Ivory','849098':'Nickel','c58b4c':'Brass','0a2435':'Canopy glass','17647a':'Floodwater','e19420':'Taxi yellow',
        'd4381f':'Rescue red','12413c':'Jade','da5626':'Signal orange','edb772':'Dough','b86929':'Crust','303b40':'Brushed steel','10181e':'Black enamel',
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
 if row['code']=='17647a':
  # Shallow, cold water. The ripples replace the real-time reflector shader.
  noise=nodes.new('ShaderNodeTexNoise');noise.location=(-855,-110)
  noise.inputs['Scale'].default_value=24
  noise.inputs['Detail'].default_value=5
  noise.inputs['Roughness'].default_value=.42
  bump=nodes.new('ShaderNodeBump');bump.location=(-489,-95)
  bump.inputs['Distance'].default_value=.026
  bump.inputs['Strength'].default_value=.48
  connect(noise.outputs[0],bump.inputs['Height']);connect(bump.outputs[0],ip['Normal'])
  ip['Coat Weight'].default_value=.85;ip['Coat Roughness'].default_value=.072
 if row['code']=='0a2435':
  ip['Coat Weight'].default_value=.72;ip['Coat Roughness'].default_value=.085
 if lit:
  # Practical panels light the camera and reflections. Physical fixtures have their own area/point lights.
  nodes.remove(bs)
  emit=nodes.new('ShaderNodeEmission');emit.location=(-60,100)
  emit.inputs[0].default_value=color
  emit.inputs[1].default_value=(1.07 if is_sign else .72) if tex else 1.42
  if tex:connect(rgb.outputs[0],emit.inputs[0])
  if row['alpha']<1:
   clear=nodes.new('ShaderNodeBsdfTransparent');clear.location=(-80,-120)
   mix=nodes.new('ShaderNodeMixShader');mix.location=(175,110)
   mix.inputs[0].default_value=row['alpha']
   connect(clear.outputs[0],mix.inputs[1]);connect(emit.outputs[0],mix.inputs[2])
   nodes['Material Output'].location=(426,110)
   connect(mix.outputs[0],nodes['Material Output'].inputs['Surface'])
  else:connect(emit.outputs[0],nodes['Material Output'].inputs['Surface'])
  if hasattr(m.cycles,'emission_sampling'):m.cycles.emission_sampling='NONE'
 else:
  if not tex:ip['Emission Color'].default_value=color
  ip['Emission Strength'].default_value=.143 if not is_deck else .16
  if hasattr(m.cycles,'emission_sampling'):m.cycles.emission_sampling='NONE'
 if tex:nodes.active=node
 return m
with tempfile.TemporaryDirectory() as t:
 folder=Path(t);src=folder/'stage.json'
 subprocess.run(['node','--v8-pool-size=1',str(here/'nightstage21.mjs'),str(src)],check=True)
 raw=json.loads(src.read_text())
 assert raw['source']==hashlib.sha256((here/'venues21.js').read_bytes()).hexdigest()
 scene['venues21_sha256']=raw['source']
 mats=[material(row,folder) for row in raw['materials']]
 # The original sky probe supplies the high-frequency reflections on metal and glass.
 env=scene.world.node_tree.nodes.new('ShaderNodeTexEnvironment')
 env.image=pack('sky',here/'maps'/'96.jpg','South Port - reflection probe')
 env.location=(-430,300)
 scene.world.node_tree.links.new(env.outputs['Color'],sky.inputs[0])
 assert all('plate'+str(i) in images for i in range(18))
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
def group_for(it,room):
 k=room['i']
 name=it.get('name')
 if name:
  if name=='Exhibit':return 'Evidence'
  if name=='Wall print':return 'Mounted artwork'
  if name in ['Lift','Railing']:return 'Building and safety'
  if name in ['Tray','Conveyor','Baking tray','Bread']:return 'Production line'
  if name in ['Welder','Spark shower']:return 'Welding arm'
  if name in ['Train','Bridge']:return 'Rail crossing'
  if name=='Drip':return 'Water and drains'
  if name in ['Rack']:return 'Switchbanks'
  return name
 x,y,z=it['xyz']
 m=raw['materials'][it['mat']]
 if 'label' in m:return 'Signage'
 if m.get('image','').startswith('plate'):return 'Panoramas'
 if m.get('image','').startswith('deck'):return 'Floor'
 if z<-12:return 'Roofline and beacons'
 if abs(x)>9.47 or abs(z)>7.65:return 'Building and safety'
 if k==0:
  if y>5.1:return 'Gantry and roof'
  if x>-.75 and z<-.61:return 'Vehicle lift'
  return 'Tools and spares'
 if k==1:
  if abs(abs(x)-4.19)<.84 and y<9.35:return 'Colonnade'
  if y>8:return 'Ceiling'
  if z<-6:return 'Mail wall and sunburst'
  if z<-3:return 'Reception'
  return 'Lounge' if abs(x)>3 else 'Floor inlay'
 if k==2:
  if y>3:return 'Floodlight towers'
  return 'Pad markings' if y<.15 else 'Rescue supplies'
 if k==3:
  if y>9.51:return 'Roof'
  if abs(x)>7.34 and z>-4:return 'Bread racks'
  if z<-3.41:return 'Flour silos' if y>4.43 else 'Brick ovens'
  if x>2 and y<4:return 'Mixers'
  return 'Service pipes and lights'
 if k==4:
  if y<-.18:return 'Water and drains'
  if y<.93:return 'Walkways'
  return 'Conduits' if y<6.68 else 'Roof'
 if y>6:return 'Observatory dome'
 return 'Forecast room'
def local_transform(it,offset):
 transform=axis@matrix(it['m'])@inverse
 if it['parent']<0:transform.translation+=offset
 return transform
def place(o,it,offset,controls):
 if it['parent']>=0:o.parent=controls[it['parent']]
 o.matrix_basis=local_transform(it,offset)
stats=[];expected={}
for room in raw['rooms']:
 k=room['i'];tag='%02d'%(k+1);title=room['name']
 location=Vector(((k%3)*90,(k//3)*90,0))
 coll=collection(tag+'   '+title+'   /   '+room['district'],scene.collection)
 coll['pier_address']='%d, %d'%tuple(room['site'])
 coll['case_evidence']=room['clue']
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
 # The UI cover is available for art direction. It is hidden in normal camera view and renders.
 cover=cam.background_images.new()
 cover.image=plate(18+k);cover.frame_method='FIT';cover.alpha=.5
 cam.show_background_images=False
 shot=put(tag+'   '+title+'   /   Arrival',cam,rig)
 shot.matrix_world=Matrix.Translation(location)@axis@matrix(room['cam'])
 marker=scene.timeline_markers.new(tag+' '+title,frame=k+1)
 marker.camera=shot
 density.inputs[1].default_value=.63*(room['fog']['density']*mist.depth)**2
 density.inputs[1].keyframe_insert(data_path='default_value',frame=k+1)
 fog.inputs[2].default_value=(*[c*1.42+.026 for c in room['fog']['rgb']],1)
 fog.inputs[2].keyframe_insert(data_path='default_value',frame=k+1)
 if k==0:scene.camera=shot
 controls=[]
 for j,item in enumerate(room['groups']):
  section=group_for(item,room) if item['parent']<0 else controls[item['parent']]['section']
  ctrl=put('%s  %s  %02d'%(tag,item['name'],j+1),None,child(section))
  ctrl.empty_display_type='PLAIN_AXES';ctrl.empty_display_size=.21
  ctrl['section']=section
  place(ctrl,item,location,controls)
  controls.append(ctrl)
 faces=0
 for it in room['objects']:
  data=geometry(it['geo'],it['mat'])
  section=group_for(it,room) if it['parent']<0 else controls[it['parent']]['section']
  count[section]=count.get(section,0)+1
  o=put('%s  %s  %03d  /  %s'%(tag,section,count[section],data.name),data,child(section))
  place(o,it,location,controls)
  expected[o.name]=Vector(xyz(it['xyz']))+location
  if not it['visible']:o.hide_render=True;o.hide_viewport=True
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
  ht=[6.58,5.19,8.64,7.15,4.31,6.78][k]
  src=location+Vector((s*3.4,1.8 if n else -2.8,ht))
  soft=fixture(rig,tag+'  Sky softbox '+str(n+1),'AREA',src,sky['rgb'],216*sky['strength'],7.42)
  soft.visible_glossy=False
 # A directional light would leak across stages. Use an aimed, broad softbox for each rim instead.
 rim=room['rim']
 src=location+Vector(xyz(rim['xyz']))*.67
 edge=fixture(rig,tag+'  Side rim','AREA',src,rim['rgb'],335*rim['strength'],4.5)
 edge.rotation_euler=(location+Vector((0,0,1.85))-src).to_track_quat('-Z','Y').to_euler()
 edge.visible_glossy=False
 # Bounce light under the main set piece reflects the colored strip fixtures.
 x,y,z=[(3.42,1.6,-1.75),(2.68,1.96,-3.89),(1.83,.78,-1.72),
        (0,1.88,-4.2),(-5.39,2,-1.9),(3.7,3.15,-1.91)][k]
 bounce=fixture(rig,tag+'  Practical spill','AREA',location+Vector((x,-z,y)),
                [(.16,.81,1),(.37,.96,.73),(.32,.88,1),(1,.31,.055),(.1,.89,1),(.65,.76,1)][k],
                [127,58,64,90,48,76][k],3.18)
 bounce.data.shape='DISK'
 bounce.visible_glossy=False
 bounce.rotation_euler[0]=-.37
 info=(title,len(room['objects']),faces)
 stats.append(info)
 print('ASSEMBLED',info,flush=True)
note=bpy.data.texts.new('START HERE - The Empty Mile')
note.write("""THE EMPTY MILE   /   V21    —    ENVIRONMENT STAGES

Select a frame from 1 to 6 to switch the active camera. Press NumPad 0 for camera view.
Every frame selects one set in a shared scene. Each metre corresponds to one game unit.
Camera backgrounds contain optional painted cover references, disabled by default.
Each exhibit, the suspended cab, helicopter, train and other mechanisms have editable
parent controls in their collections. The six artwork panels and six evidence prints
are meshes with their own linked images. Each scene sits at its correct grid address
in the game. The stages here have been moved apart for editing.
Use the Outliner to isolate a room or move a group of furnishings. To edit the shape
of just one linked primitive, first make its object data single-user.

""")
for k,(title,num,faces) in enumerate(stats):note.write('%d    %-22s  %4d parts    %6d triangles\n'%(k+1,title,num,faces))
note.write("""
Geometry, deck UVs, window views and camera poses come from the game sets.
Materials use Blender shading and practical lights. Reflections use Cycles. All
textures are packed, including new rasterizations of the original sign layouts.
Machinery is posed at the arrival frame. Solid viewport mode is for editing.
Use the Cycles render to see lighting, reflections and emissive panels.
Stars and rain are converted to editable meshes at their arrival positions.
Character rigs, UI, screen-space particles, projected marks and gameplay are omitted.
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
 assert scene.camera.data.background_images[0].image.packed_file
 assert sum(len(o.data.polygons) for o in c.all_objects if o.type=='MESH')==stats[k][2]
 assert all(len(poly.vertices)==3 for o in c.all_objects if o.type=='MESH' for poly in o.data.polygons)
 assert any(o.type=='EMPTY' and 'Exhibit' in o.name for o in c.all_objects)
 assert any(o.type=='LIGHT' for o in c.all_objects)
 assert all(math.isfinite(v) for o in c.all_objects for row in o.matrix_world for v in row)
 for o in c.all_objects:
  if o.type=='MESH':
   # An unlit strobe is excluded from the active view layer. Its world
   # transform is only evaluated by Blender after the light comes on.
   world=o.matrix_world
   if o.hide_viewport:
    world=o.matrix_basis if o.parent is None else o.parent.matrix_world@o.matrix_basis
   delta=(world.translation-expected[o.name]).length
   assert delta<.0002,(o.name,delta)
external=[i for i in bpy.data.images if i.source=='FILE']
assert len(external)==len(images) and all(x.packed_file and x.size[0]>0 for x in external)
print('VERIFIED The Empty Mile',len(external),'packed images',sum(i[1] for i in stats),'meshes',sum(i[2] for i in stats),'triangles',flush=True)
assert scene['venues21_sha256']==hashlib.sha256((here/'venues21.js').read_bytes()).hexdigest()
print('SOURCE',scene['venues21_sha256'],flush=True)
if '--probe' in sys.argv:
 scene.render.resolution_percentage=20
 scene.cycles.samples=7;scene.cycles.use_denoising=False
 scene.render.image_settings.file_format='JPEG'
 with tempfile.TemporaryDirectory() as td:
  frames=set()
  for k in range(1,7):
   scene.frame_set(k)
   shot=Path(td)/('mile_%d.jpg'%k)
   scene.render.filepath=str(shot)
   bpy.ops.render.render(write_still=True)
   with Image.open(shot) as preview:
    assert min(ImageStat.Stat(preview).stddev)>9
   pixels=shot.read_bytes()
   frames.add(hashlib.sha256(pixels).hexdigest())
   if '--show' in sys.argv:print('PREVIEW',k,base64.b64encode(pixels).decode(),flush=True)
  assert len(frames)==6
  print('Six distinct renders checked.',flush=True)
