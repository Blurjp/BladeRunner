"""Build the Petrel studio scene from the browser ship.
Run blender -t 2 -b --factory-startup --python-exit-code 1 -P petrel19.py -- /tmp/Petrel_CG29_V19.blend
Requires Blender 4.3+, Pillow, Node and the project's installed three package.
"""
import bpy,math,sys,json,subprocess,tempfile
from pathlib import Path
from mathutils import Vector
from PIL import Image,ImageDraw,ImageFont
bpy.ops.wm.read_factory_settings(use_empty=True)
here=Path(__file__).resolve().parent
out=Path(sys.argv[sys.argv.index('--')+1]).resolve() if '--' in sys.argv else here/'Petrel_CG29_V19.blend'
studio=bpy.context.scene
studio.name='CG-29   /   South Port • Propulsion trials'
studio.render.engine='CYCLES'
studio.cycles.samples=40
studio.cycles.max_bounces=5
import _cycles
studio.cycles.use_denoising=bool(getattr(_cycles,"with_openimagedenoise",False))
if not studio.cycles.use_denoising:studio.cycles.samples=96
studio.render.fps=30
studio.render.resolution_x=1920
studio.render.resolution_y=1080
studio.render.resolution_percentage=100
studio.frame_start=1
studio.frame_end=241
studio.unit_settings.system='METRIC'
studio.world=bpy.data.worlds.new('Dusk')
studio.world.use_nodes=True
studio.world.node_tree.nodes['Background'].inputs[0].default_value=(.09,.14,.205,1)
studio.view_settings.look='AgX - Medium High Contrast'
def collection(name):
 c=bpy.data.collections.new(name);studio.collection.children.link(c);return c
hull,fore,aft,stage,shots=[collection(x) for x in ['01   Frame and canopy','02   Lift impellers','03   Vector drive','04   Hangar studio','05   Lenses']]
def make(name,data,coll):
 ob=bpy.data.objects.new(name,data);coll.objects.link(ob);return ob
def rgb(value):
 if value.startswith('rgba'):
  a=value[5:-1].split(',');return (*map(int,a[:3]),round(float(a[3])*255))
 return value
def painted(item,title,folder):
 w,h=item['width'],item['height']
 im=Image.new('RGB',(w*2,h*2))
 d=ImageDraw.Draw(im,'RGBA')
 for cmd,val,*a in item['ops']:
  fill=rgb(val)
  if cmd=='text':
   text,px,x,y,maxw=a
   try:font=ImageFont.truetype('DejaVuSansMono-Bold.ttf',px*2)
   except OSError:font=ImageFont.load_default(size=px*2)
   d.text((x*2,y*2),text,font=font,fill=fill,anchor='ms')
  elif cmd=='circle':
   x,y,r=a;d.ellipse(((x-r)*2,(y-r)*2,(x+r)*2,(y+r)*2),fill=fill)
  else:
   x,y,s,t=a[:4];b=(x*2,y*2,(x+s)*2,(y+t)*2)
   if cmd=='fill':d.rectangle(b,fill=fill)
   else:d.rectangle(b,outline=fill,width=round(a[4]*2))
 name=title+'.png';path=folder/name
 im.resize((w,h),Image.Resampling.LANCZOS).save(path)
 tex=bpy.data.images.load(str(path));tex.pack();tex.filepath='//textures/'+name
 return tex
with tempfile.TemporaryDirectory() as td:
 folder=Path(td);src=folder/'parts.json'
 subprocess.run(['node',str(here/'petrel19.mjs'),str(src)],check=True)
 a=json.loads(src.read_text())
 images=[painted(x,name,folder) for x,name in zip(a['canvases'],['Airframe panels','Stern plate','Rescue crest','Jet caution'])]
materials=[]
for i,row in enumerate(a['paints']):
 m=bpy.data.materials.new(row['name']);m.use_nodes=True
 nt=m.node_tree;bs=nt.nodes['Principled BSDF']
 ip=bs.inputs;col=(*row['color'],1);m.diffuse_color=col
 ip['Base Color'].default_value=col
 ip['Metallic'].default_value=row.get('metal',0)
 ip['Roughness'].default_value=row.get('rough',.48)
 ip['Alpha'].default_value=row['alpha']
 if row['name']=='Polarised canopy':
  ip['Coat Weight'].default_value=1;ip['Coat Roughness'].default_value=.09
 if row['basic']:
  ip['Emission Color'].default_value=col
  ip['Emission Strength'].default_value=.72 if row['tex']>0 else 3.1
 if row['tex']>=0:
  tex=nt.nodes.new('ShaderNodeTexImage');tex.image=images[row['tex']];tex.location=(-640,160)
  tex.extension='EXTEND'
  if row['basic']:
   nt.links.new(tex.outputs[0],ip['Emission Color']);nt.links.new(tex.outputs[0],ip['Base Color'])
  else:
   mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.location=(-306,220)
   mix.inputs[0].default_value=1;mix.inputs[2].default_value=col
   nt.links.new(tex.outputs[0],mix.inputs[1]);nt.links.new(mix.outputs[0],ip['Base Color'])
   bump=nt.nodes.new('ShaderNodeBump');bump.location=(-301,-130)
   bump.inputs['Distance'].default_value=.006;bump.inputs['Strength'].default_value=.25
   nt.links.new(tex.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],ip['Normal'])
 materials.append(m)
def xyz(x,y,z):return x,-z,y
def triples(buf):return zip(*[iter(buf)]*3)
def addlight(name,coll,kind,color,energy,size):
 light=bpy.data.lights.new(name,kind);light.energy=energy;light.color=color
 if kind=='POINT':light.shadow_soft_size=size
 else:light.size=size
 return make(name,light,coll)
objects=[];rotors={};triangles=0
for i,n in enumerate(a['nodes']):
 parent=objects[n['parent']] if n['parent']>=0 else None
 coll=parent.users_collection[0] if parent else hull
 det=n['name'];side='L' if n['pos'][0]<0 else 'R'
 if det=='Lift fan':coll=fore;det+=' '+side
 if det.startswith('Vector turbine'):coll=aft
 if 'mesh' in n:
  p=n['mesh'];mat=materials[p['mat']]
  geo=bpy.data.meshes.new(p['type'])
  geo.from_pydata([xyz(*v) for v in triples(p['vertices'])],[],list(triples(p['indices'])))
  geo.update()
  triangles+=len(geo.polygons)
  uv=geo.uv_layers.new(name='Original UV')
  for loop in geo.loops:
   j=loop.vertex_index*2;uv.data[loop.index].uv=p['uv'][j:j+2]
  geo.materials.append(mat)
  for f in geo.polygons:f.use_smooth=True
  geo.normals_split_custom_set_from_vertices([xyz(*v) for v in triples(p['normals'])])
  kind=p['type'].replace('Geometry','').replace('Buffer','Loft')
  name=mat.name+' / '+kind
  if n['parent'] in rotors and abs(n['pos'][2]-.276)<1e-5:
   parent=rotors[n['parent']];name='Lift vane'
  ob=make(name,geo,coll)
 elif 'light' in n:
  nozzle=coll==aft
  ob=addlight('Exhaust spill' if nozzle else 'Position lamp '+side,coll,'POINT',n['light'],52 if nozzle else 8,.24 if nozzle else .08)
 else:
  ob=make(det,None,coll);ob.empty_display_size=.25
  if coll==fore:
   rotor=make('Lift shaft '+side,None,fore);rotor.empty_display_size=.16;rotor.parent=ob
   rotors[i]=rotor
 objects.append(ob);ob.parent=parent;ob.location=xyz(*n['pos'])
 w,x,y,z=n['rot'];ob.rotation_mode='QUATERNION';ob.rotation_quaternion=(w,x,-z,y)
 x,y,z=n['scale'];ob.scale=(x,z,y)
 if n.get('mesh',{}).get('mat') in [19,20]:ob.name='Exhaust cone';ob.scale=(1,1,y)
 if 'light' in n:ob.scale=(1,1,1)
root=objects[0];root.empty_display_type='PLAIN_AXES';root.empty_display_size=2.1
root['airframe']='South Port Air Rescue / serial 029';root['game_source']='craft19.js'
for f,frame in enumerate(a['keys'],1):
 for side,(pid,tilt,cid,spin,jid,pos,length,alpha,lid,flare) in enumerate(frame):
  pod,comp,jet,lamp=[objects[j] for j in (pid,cid,jid,lid)]
  for ob,axis,v in [(pod,0,tilt),(comp,1,-spin)]:
   ob.rotation_mode='XYZ';ob.rotation_euler[axis]=v;ob.keyframe_insert(data_path='rotation_euler',index=axis,frame=f)
  jet.location.y=-pos;jet.scale.z=length
  jet.keyframe_insert(data_path='location',index=1,frame=f);jet.keyframe_insert(data_path='scale',index=2,frame=f)
  ip=jet.active_material.node_tree.nodes['Principled BSDF'].inputs['Alpha']
  ip.default_value=alpha;ip.keyframe_insert(data_path='default_value',frame=f)
  lamp.data.energy=120*flare;lamp.data.keyframe_insert(data_path='energy',frame=f)
 for rotor,engine in zip(rotors.values(),frame):
  rotor.rotation_euler.y=engine[3]*.63;rotor.keyframe_insert(data_path='rotation_euler',index=1,frame=f)
def aim(ob,pos,target=(0,0,0)):
 ob.location=pos;ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
for name,pos,color,energy,size in [
 ('Overhead softbox',(2,-2,6),(1,.84,.68),780,6),('Cool bounce',(-4,-4,2),(.44,.74,1),610,4),
 ('Sky rim',(1,5,4),(.27,.68,1),1080,4),('Warm blade',(5,-2,1.5),(1,.31,.09),620,3)]:
 aim(addlight(name,stage,'AREA',color,energy,size),pos)
geo=bpy.data.meshes.new('Soundstage')
geo.from_pydata([(-80,-80,0),(80,-80,0),(80,80,0),(-80,80,0)],[],[(0,1,2,3)])
deck=make('Polished basalt',geo,stage);deck.location.z=-2.18
m=bpy.data.materials.new('Basalt');m.use_nodes=True;m.diffuse_color=(.012,.017,.027,1)
bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=m.diffuse_color
bs.inputs['Metallic'].default_value=.66;bs.inputs['Roughness'].default_value=.29;geo.materials.append(m)
for name,pos,target,focal,frame in [
 ('01   Wake',(7.9,-10.8,5.7),(0,0,-.1),51,1),
 ('02   Exhaust detail',(2.7,-6.15,1.14),(1,-2.42,-.09),47,55),
 ('03   Intercept',(-7.7,11.7,5.12),(0,.13,-.05),51,110),
 ('04   Recovery',(0,-12,4.5),(0,0,-.07),48,181)]:
 lens=bpy.data.cameras.new(name);lens.lens=focal
 c=make(name,lens,shots);aim(c,pos,target)
 mark=studio.timeline_markers.new(name,frame=frame);mark.camera=c
 if frame==1:studio.camera=c
for area in bpy.context.screen.areas:
 if area.type!='VIEW_3D':continue
 view=area.spaces.active;view.region_3d.view_perspective='CAMERA';view.overlay.show_overlays=False
 view.shading.color_type='MATERIAL';view.shading.light='STUDIO';view.shading.show_cavity=True
studio.frame_set(1)
bpy.context.view_layer.objects.active=root;root.select_set(True)
print('PETREL',len(objects),'source objects',triangles,'triangles',len(images),'packed images')
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
