"""Build / verify the six animated South Port maintenance bays. See fleet24.md."""
import argparse, json, math, sys
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
p=argparse.ArgumentParser()
p.add_argument('--dir',default='/tmp/fleet24')
p.add_argument('--output',default='/tmp/South_Port_Fleet_V24.blend')
p.add_argument('--check',action='store_true')
p.add_argument('--render')
p.add_argument('--indices',default='012345')
p.add_argument('--width',type=int,default=1120)
p.add_argument('--samples',type=int,default=10)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
D=bpy.data
zaxis=Vector((0,0,1))
names=['Minnow','Claret','Kite','Ox','Lucent','Daybreak']
def code(i):
 return '%02d / %s'%(i+1,names[i])
def validate():
 sc=bpy.context.scene
 assert len(sc.timeline_markers)==6
 assert all(i.packed_file for i in D.images if i.type=='IMAGE' and i.source=='FILE')
 assert len(D.cameras)==6 and len(D.lights)==30 and len(D.actions)==20
 n=0
 for i in range(6):
  objs=D.collections[code(i)].all_objects
  moving=[o for o in objs if o.animation_data and o.animation_data.action]
  assert len(moving)==[3,2,2,6,4,3][i]
  n+=sum(o.type=='MESH' for o in objs)
  for f in [1,9,17,25,33,41]:
   sc.frame_set(f)
   assert all(math.isfinite(v) for o in objs for v in o.location)
   assert sc.camera.name==code((f-1)//8)
  sc.frame_set(1);one=[obj.matrix_world.copy() for obj in moving]
  sc.frame_set(4);two=[obj.matrix_world.copy() for obj in moving]
  assert all(x!=y for x,y in zip(one,two))
 sc.frame_set(1)
 print('Validated',n,'vehicle meshes',len(D.actions),'actions',len([i for i in D.images if i.packed_file]),'images',len(D.cameras),'cameras',len(D.lights),'lights',flush=True)
def render():
 sc=bpy.context.scene
 sc.render.resolution_x=a.width;sc.render.resolution_y=round(a.width*.625)
 sc.render.resolution_percentage=100
 sc.cycles.samples=a.samples;sc.cycles.use_adaptive_sampling=False
 sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=97
 path=Path(a.render);path.mkdir(exist_ok=True,parents=True)
 for k in a.indices:
  i=int(k)
  sc.frame_set(1+i*8)
  for o in D.collections['09 / Lighting'].objects:o.hide_render=not o.name.startswith(names[i])
  sc.render.filepath=str(path/('%02d.jpg'%i))
  bpy.ops.render.render(write_still=True)
 for o in D.collections['09 / Lighting'].objects:o.hide_render=False
if a.check:
 validate()
 if a.render:render()
 sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.name='THE EBB LINE   /   South Port service hangar'
sc.render.engine='CYCLES';sc.render.resolution_x=1920;sc.render.resolution_y=1200
sc.render.resolution_percentage=100;sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.fps=24;sc.frame_start=1;sc.frame_end=96
sc.cycles.samples=48;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2;sc.cycles.use_light_tree=True
sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False;sc.cycles.sample_clamp_indirect=1.13;sc.cycles.sample_clamp_direct=11.
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.74
sc.world=D.worlds.new('Midnight');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.069,.099,.167,1)
place=bpy.context.view_layer
def group(tag,parent=None):
 g=D.collections.new(tag)
 (parent or sc.collection).children.link(g);return g
cams=group('07 / Cameras')
bays=group('08 / Service bays')
fixtures=group('09 / Lighting')
def material(label,srgb,met=.3,rough=.4,glow=0):
 m=D.materials.new(label);m.diffuse_color=(*srgb,1);m.use_nodes=True
 bs=m.node_tree.nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=m.diffuse_color
 bs.inputs['Metallic'].default_value=met;bs.inputs['Roughness'].default_value=rough
 if glow:
  bs.inputs['Emission Color'].default_value=m.diffuse_color;bs.inputs['Emission Strength'].default_value=glow
  m.cycles.emission_sampling='NONE'
 return m
ground=material('Wet stone',(.045,.07,.097),.38,.284)
tree=ground.node_tree;nodes=tree.nodes;links=tree.links
noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.91;noise.inputs['Detail'].default_value=5.
coords=nodes.new('ShaderNodeTexCoord');links.new(coords.outputs['Object'],noise.inputs['Vector'])
ramp=nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.295;ramp.color_ramp.elements[0].color=(.115,.115,.115,1)
ramp.color_ramp.elements[1].position=.716;ramp.color_ramp.elements[1].color=(.482,.482,.482,1)
links.new(noise.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs['Color'],nodes['Principled BSDF'].inputs['Roughness'])
bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.019
links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
noise.location=(-723,0);coords.location=(-919,0);ramp.location=(-405,86);bump.location=(-405,-172)
steel=material('Titanium',(.093,.147,.191),.59,.343)
wall=material('Navy',(.027,.049,.071),.24,.469)
ink=material('Maintenance ink',(.91,.396,.042),.24,.381)
rubber=material('Oil',(.009,.013,.021),.17,.64)
amber=material('Sodium tube',(1,.276,.048),.1,.4,4.3)
cyan=material('Fluorescent',(.24,.785,1),.12,.37,5.5)
def block(tag,mat,pos,size,ang=0):
 x,y,z=[v*.5 for v in size]
 verts=[(dx*x,dy*y,dz*z) for dz in (-1,1) for dy in (-1,1) for dx in (-1,1)]
 faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
 data=D.meshes.new(tag)
 data.from_pydata(verts,[],faces);data.update();data.materials.append(mat)
 o=D.objects.new(tag,data);o.location=pos;o.rotation_euler[2]=ang;room.objects.link(o)
 return o
def lamp(name,pos,target,tint,watts,w,h):
 data=D.lights.new(name,'AREA');data.energy=watts;data.color=tint
 data.shape='RECTANGLE';data.size=w;data.size_y=h
 data.use_custom_distance=True;data.cutoff_distance=29.*scale
 o=D.objects.new(name,data);o.location=pos;o.rotation_euler=(target-pos).to_track_quat('-Z','Y').to_euler()
 fixtures.objects.link(o)
def setcam(i,aim,ray,points):
 name=code(i)
 data=D.cameras.new(name);data.sensor_width=36;data.lens=[52,51,54,50,56,52][i]
 cam=D.objects.new(name,data);cams.objects.link(cam);rot=(-ray).to_track_quat('-Z','Y')
 cam.rotation_euler=rot.to_euler();cam.data.clip_start=.02;cam.data.clip_end=82
 local=(points-np.asarray(aim))@np.asarray(rot.to_matrix())
 ratio=36/(2*data.lens)
 dist=max(np.max(np.abs(local[:,0])/(.877*ratio)+local[:,2]),np.max(np.abs(local[:,1])/(.808*.625*ratio)+local[:,2]))
 projected=local[:,:2]/(dist-local[:,2:3])/ratio
 dx,dy=(projected.max(axis=0)+projected.min(axis=0))*.25
 cam.location=aim+ray*float(dist)
 data.shift_x=float(dx);data.shift_y=float(dy)
 data.dof.use_dof=True;data.dof.focus_distance=dist*.939;data.dof.aperture_fstop=6.4;data.dof.aperture_blades=8
 sc.timeline_markers.new(name,frame=1+8*i).camera=cam
 if i==0:sc.camera=cam
def points_of(group):
 chunks=[]
 for o in group:
  if o.type!='MESH':continue
  vs=np.empty(len(o.data.vertices)*3,dtype=np.float32)
  o.data.vertices.foreach_get('co',vs)
  world=np.asarray(o.matrix_world)
  chunks.append(vs.reshape(-1,3)@world[:3,:3].T+world[:3,3])
 return np.concatenate(chunks)
def patch(objs):
 for o in objs:
  if o.type!='MESH':continue
  m=o.data.materials[0];tree=m.node_tree
  # glTF unlit materials are camera-only on import. Let working lamps also
  # appear in the service floor reflections, leaving paint decals unlit.
  if m.name.split('.')[0] in ('Strobe','Nozzle','Light'):
   em=next(n for n in tree.nodes if n.type=='EMISSION')
   outlet=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
   tree.links.new(em.outputs[0],outlet.inputs[0])
   em.inputs['Strength'].default_value=5.7 if m.name.startswith('Light') else 8
   m.cycles.emission_sampling='NONE'
  if next((n for n in tree.nodes if n.type=='EMISSION'),None) and any(n.type=='TEX_IMAGE' for n in tree.nodes):
   # A printed decal needs an albedo even on the unlit materials so it stays
   # legible in the compositing guide pass.
   bs=tree.nodes.new('ShaderNodeBsdfPrincipled')
   tex=next(n for n in tree.nodes if n.type=='TEX_IMAGE')
   out=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
   tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
   tree.links.new(tex.outputs['Color'],bs.inputs['Emission Color'])
   bs.inputs['Emission Strength'].default_value=1.23
   bs.inputs['Roughness'].default_value=.48
   bs.inputs['Specular IOR Level'].default_value=.21
   tree.links.new(bs.outputs[0],out.inputs[0])
   bs.location=(-305,-369);m.cycles.emission_sampling='NONE'
  if m.name.startswith('Polarised'):
   bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
   bs.inputs['Coat Weight'].default_value=.512;bs.inputs['Coat Roughness'].default_value=.135
  if m.name.startswith('Weatherproof') or m.name.startswith('Enamel'):
   bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
   bs.inputs['Coat Weight'].default_value=.266;bs.inputs['Coat Roughness'].default_value=.235
   # Restrict extra highlights to real edges.
   bevel=o.modifiers.new('Edge highlight','BEVEL')
   bevel.width=.0085;bevel.segments=2;bevel.limit_method='ANGLE';bevel.angle_limit=.617
   bevel.harden_normals=True
for i in range(6):
 col=group(code(i));room=group(names[i]+' / Stage',bays)
 place.active_layer_collection=place.layer_collection.children[col.name]
 old=set(sc.objects)
 bpy.ops.import_scene.gltf(filepath=str(Path(a.dir)/('%02d.glb'%i)),import_pack_images=True)
 objs=set(sc.objects)-old
 for o in objs:
  for c in list(o.users_collection):
   if c!=col:c.objects.unlink(o)
  if col not in list(o.users_collection):col.objects.link(o)
 patch(objs)
 root=next(o for o in objs if o.parent is None)
 origin=Vector((i*88.,0.,0.));root.location=origin
 place.update()
 cloud=points_of(objs)
 root.location.z-=float(np.min(cloud[:,2]))
 if i==0:root.location.z+=.046
 if i==1:root.location.z+=.22
 place.update();cloud=points_of(objs)
 size=cloud.max(axis=0)-cloud.min(axis=0);aim=Vector((cloud.max(axis=0)+cloud.min(axis=0))*.5)
 scale=float(max(size[1],size[0])/12)
 ray=Vector([(1,.696,.373),(-1,.715,.279),(1,.816,.786),(-1,.712,.35),(1,.496,.283),(-1,-.87,.831)][i]).normalized()
 setcam(i,aim,ray,cloud)
 facing=Vector((ray.x,ray.y,0)).normalized()
 side=Vector((-facing.y,facing.x,0))
 heading=math.atan2(side.y,side.x)
 def at(x,y,z):return origin+scale*(side*x+facing*y+zaxis*z)
 def deck(n,m,x,y,z,w,d,h):return block(n,m,at(x,y,z),tuple(scale*t for t in (w,d,h)),heading)
 deck('Underlay',ground,0,1,-.075,35,39,.15)
 deck('Back wall',wall,0,-8.6,5.3,35,.38,11)
 deck('High rail',steel,0,-8.365,4.64,35,.22,.18)
 deck('Signal bar',cyan,0,-8.209,4.677,33,.105,.051)
 deck('Kick plate',rubber,0,-8.217,.233,33,.47,.46)
 for j in range(-6,7):
  deck('Upright',steel,j*2.43,-8.326,4.636,.091,.213,9.272)
  deck('Low light',cyan if j%2 else amber,j*2.43,-8.0,.657,1.04,.049,.041)
 for x in [-8.214,-5.08,5.08,8.214]:
  deck('Service beam',rubber,x,-8.036,4.24,.269,.587,8.47)
  deck('Strip light',cyan if x<0 else amber,x,-7.733,3.29,.079,.042,4.391)
 for s in [-1,1]:
  # floor markings follow each vehicle's longitudinal axis
  width=size[0]*.541+.36*scale
  block('Guide stripe',ink,origin+Vector((s*width,0,.003)),(.069*scale,18*scale,.005))
  for j in range(-8,9):
   block('Strip',steel,origin+Vector((s*(width+.317*scale),j*scale,.004)),(.412*scale,.694*scale,.006))
  block('Line',rubber,origin+Vector((s*(width+.687*scale),0,.006)),(.12*scale,19*scale,.009))
  if i==1:
   block('Rail head',steel,origin+Vector((s*.845,0,.185)),(.22,18,.075))
   block('Track',rubber,origin+Vector((s*.845,0,.087)),(.128,18,.174))
 if i==0:
  for d in [-1,1]:
   block('Foil cradle',steel,origin+Vector((0,d*3.276,.027)),(4.654,.862,.065))
 for label,x,y,z,color,power,w,h in [
  ('Softbox',-4.6,4.57,8.241,(1,.828,.651),2882,6.4,2.28),
  ('Blue rim',-2.45,-5.963,5.529,(.214,.655,1),2660,9.37,.692),
  ('Sky',5.426,3.647,4.673,(.465,.816,1),1023,3.02,3.633),
  ('Warm rim',6.732,-3.142,2.93,(1,.273,.089),1409,.483,5.25),
  ('Underfill',.21,6.772,1.371,(.437,.723,1),482,5.124,.516)]:
  lamp(names[i]+' / '+label,at(x,y,z),aim,color,power*scale**2,w*scale,h*scale)

# Surface-aware smoothing on the preview render, followed by lamp diffraction.
sc.use_nodes=True
tree=sc.node_tree;tree.nodes.clear()
nodes=tree.nodes;links=tree.links
layers=nodes.new('CompositorNodeRLayers');layers.location=(-1010,0)
sc.view_layers[0].use_pass_diffuse_color=True;sc.view_layers[0].use_pass_normal=True
guide=nodes.new('CompositorNodeMixRGB');guide.blend_type='ADD';guide.inputs[0].default_value=.218;guide.location=(-753,-268)
links.new(layers.outputs['DiffCol'],guide.inputs[1]);links.new(layers.outputs['Normal'],guide.inputs[2])
soft=nodes.new('CompositorNodeBilateralblur');soft.location=(-505,-165)
soft.iterations=1;soft.sigma_color=.118;soft.sigma_space=1.33
links.new(layers.outputs[0],soft.inputs[0]);links.new(guide.outputs[0],soft.inputs[1])
mix=nodes.new('CompositorNodeMixRGB');mix.inputs[0].default_value=.921;mix.location=(-265,0)
links.new(layers.outputs[0],mix.inputs[1]);links.new(soft.outputs[0],mix.inputs[2])
glow=nodes.new('CompositorNodeGlare');glow.glare_type='FOG_GLOW';glow.quality='HIGH'
glow.threshold=2.41;glow.size=7;glow.mix=-.541
links.new(mix.outputs[0],glow.inputs[0])
out=nodes.new('CompositorNodeComposite');out.location=(263,0)
links.new(glow.outputs[0],out.inputs[0])
guide=D.texts.new('00 / In service')
guide.write('THE EBB LINE    /    SOUTH PORT SERVICE HANGAR    /    24\n\n')
guide.write('Camera cuts at frames 1, 9, 17, 25, 33 and 41. Render with F12. Each vehicle is an independent collection. Select its named root to move the whole assembly. Collections 07–09 hold cameras, the bays and area lights.\n\n')
guide.write('Running gear, fans and radar use separate four-second loops. All other components are grouped by surface finish. Vehicle scale is in metres. These are exterior models. Playable interactions and interiors are separate.\n')
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
  sp.shading.color_type='TEXTURE';sp.clip_start=.016;sp.clip_end=760
place.active_layer_collection=place.layer_collection
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
validate()
sc.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=a.output,compress=True)
if a.render:render()
