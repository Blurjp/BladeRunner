"""Build the South Port wardrobe and performance scene.

    node fit22_test.mjs --bake /tmp/fits22.json
    blender -b -t 2 --factory-startup --python-exit-code 1 -P cast21_stage.py -- /tmp/baseCast22.blend
    blender -b /tmp/baseCast22.blend -t 2 --python-exit-code 1 -P fit22_stage.py -- /tmp/fits22.json /tmp/South_Port_Cast_V22.blend --proof /tmp/fit22

Append --samples 16 --width 480 for the presentation render. All procedural
patterns come from the same JavaScript used by the game. No network access.
"""
from pathlib import Path
import argparse,sys,json,math,bpy,numpy as np
from mathutils import Vector

cli=argparse.ArgumentParser()
cli.add_argument('json');cli.add_argument('out')
cli.add_argument('--proof');cli.add_argument('--samples',type=int,default=3)
cli.add_argument('--width',type=int,default=320)
cli.add_argument('--reference',help='Directory containing optional numbered concept sheets')
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
patterns=json.loads(Path(args.json).read_text())
assert len(patterns)==6
A=bpy.data
sc=bpy.context.scene
assert len(sc.timeline_markers)==6
sc.name='South Port / Wardrobe and dialogue'
sc.render.resolution_x=1080;sc.render.resolution_y=1728
sc.render.engine='CYCLES';sc.cycles.samples=32
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.056,.084,.124,1)
sc.render.use_sequencer=False
start=sorted(sc.timeline_markers,key=lambda m:m.frame)
intro=A.texts.new('00 / Wardrobe and editing')
intro.write('THE EBB LINE    /    SOUTH PORT   22\n\nSix camera cuts from the tailoring session. Play from frame 1 at 24 fps.\nSelect the costume or body in its cast collection to inspect the weights.\nBody fit and Portrait fit are relative shape keys. Keep both at 1 in use.\nWeave, Hardware and Signal are separate skinned meshes with vertex colors.\nThe portraits and the voice takes are packed. See the caller session text for lines.\nUse rendered view for the full portrait projection and the original normal maps.\n\n')
def color_mat(tag,rough,metal):
 m=A.materials.new(tag);m.use_nodes=True
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
 v=nt.nodes.new('ShaderNodeVertexColor');v.layer_name='Dye';v.location=(-460,315)
 nt.links.new(v.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 if tag.endswith('Signal'):
  nt.links.new(v.outputs[0],bs.inputs['Emission Color'])
  bs.inputs['Emission Strength'].default_value=.3
 if tag.endswith('Weave'):
  uv=nt.nodes.new('ShaderNodeTexCoord');uv.location=(-1130,-106)
  noise=nt.nodes.new('ShaderNodeTexNoise');noise.location=(-883,-106)
  nt.links.new(uv.outputs['Object'],noise.inputs['Vector'])
  noise.inputs['Scale'].default_value=625
  bump=nt.nodes.new('ShaderNodeBump');bump.location=(-550,-151)
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
  bump.inputs['Strength'].default_value=.176;bump.inputs['Distance'].default_value=.00042
  nt.links.new(bump.outputs[0],bs.inputs['Normal'])
 return m
def piece22(rig,col,data,record):
 tag=data['name']
 xyz=np.array(data['position'],'f').reshape(-1,3)[:,[0,2,1]]*[1,-1,1]
 assert np.isfinite(xyz).all()
 faces=np.array(data['index'],np.int32).reshape(-1,3)
 g=A.meshes.new(tag);g.from_pydata(xyz.tolist(),[],faces.tolist());g.update()
 o=A.objects.new(tag,g);col.objects.link(o);o.parent=rig
 rgba=np.ones((len(xyz),4),'f');rgba[:,:3]=np.array(data['color'],'f').reshape(-1,3)
 attr=g.color_attributes.new(name='Dye',type='FLOAT_COLOR',domain='POINT')
 attr.data.foreach_set('color',rgba.ravel())
 uv=np.array(data['uv'],'f').reshape(-1,2)
 g.uv_layers.new(name='Pattern');g.uv_layers[0].data.foreach_set('uv',uv[faces.ravel()].ravel())
 g.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
 mat=color_mat(tag,data['rough'],data['metal'])
 mat.diffuse_color=(*np.median(rgba[:,:3],axis=0),1);g.materials.append(mat)
 indices=np.array(data['skinIndex']).reshape(-1,4)
 weights=np.array(data['skinWeight']).reshape(-1,4)
 assert np.allclose(weights.sum(axis=1),1)
 for b,bname in enumerate(record['bones']):
  active=np.where(indices==b,weights,0).sum(axis=1)
  if not np.any(active>0):continue
  group=o.vertex_groups.new(name=bname)
  for strength in np.unique(active[active>0]):
   group.add(np.where(active==strength)[0].tolist(),float(strength),'REPLACE')
 mod=o.modifiers.new('Bind / '+tag,'ARMATURE');mod.object=rig
 o['Pattern']=record['tag'];o['Triangles']=len(faces)
 return o
def camera(col,name,x,z):
 d=A.cameras.new(name);d.type='ORTHO';d.ortho_scale=2.16
 cam=A.objects.new(name,d);col.objects.link(cam);cam.location=(x+.52,-5.4,1.38)
 cam.rotation_euler=(Vector((x,0,z))-cam.location).to_track_quat('-Z','Y').to_euler()
 return cam
def light(col,name,xyz,target,c,power,diameter):
 d=A.lights.new(name,'AREA')
 d.color=c;d.energy=power;d.size=diameter;d.shape='DISK'
 o=A.objects.new(name,d);col.objects.link(o)
 o.location=xyz;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def concept(col,path,x,name):
 im=A.images.load(str(path));im.name='Wardrobe reference / '+name;im.pack()
 g=A.meshes.new(im.name)
 w=.95*im.size[0]/im.size[1]
 g.from_pydata([(-w,0,-.95),(w,0,-.95),(w,0,.95),(-w,0,.95)],[],[(0,1,2,3)])
 uv=g.uv_layers.new();uv.data.foreach_set('uv',np.array([0,0,1,0,1,1,0,1],'f'))
 mat=A.materials.new(im.name);mat.use_nodes=True
 nt=mat.node_tree;img=nt.nodes.new('ShaderNodeTexImage');img.image=im;img.location=(-500,350)
 nt.links.new(img.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);nt.nodes.active=img
 g.materials.append(mat)
 o=A.objects.new(im.name,g);col.objects.link(o);o.location=(x-1.45,.21,1.1)
 o.hide_render=True
frames=[]
for i,rec in enumerate(patterns):
 name=rec['name'];rig=A.objects['Rig / '+name];body=A.objects['Actor / '+name];col=rig.users_collection[0]
 x=rig.location.x;startframe=start[i].frame
 portrait=start[i].camera
 assert start[i].name==name
 portrait.location.z+=(rec['height']-rig.scale.z)*1.682
 rig.scale=(rec['girth'],rec['girth'],rec['height'])
 for part in list(rig.children):
  if part.parent_type=='BONE' and part.parent_bone=='chest':
   A.objects.remove(part,do_unlink=True)
 A.objects['Higgsfield / '+name].hide_render=True
 if args.reference:
  ref=Path(args.reference)/f'{i+12}.jpg'
  if ref.is_file():concept(col,ref,x,name)
 dye=tuple(((rec['dye']>>n&255)/255.)**2.2 for n in (16,8,0))
 for node in body.active_material.node_tree.nodes:
  if node.label in ('Coat dye','Lift on dark cloth'):node.inputs[2].default_value=(*dye,1)
 key=body.shape_key_add(name='Body fit',from_mix=False)
 original=np.empty((len(body.data.vertices),3),'f')
 body.data.shape_keys.key_blocks[0].data.foreach_get('co',original.ravel())
 d=np.array(rec['delta'],'f').reshape(-1,3)[:,[0,2,1]]*[1,-1,1]
 assert d.shape==original.shape and not np.any(d[original[:,2]>1.524])
 original+=d
 key.data.foreach_set('co',original.ravel());key.value=1
 body['Body fit vertices']=int((np.linalg.norm(d,axis=1)>.00001).sum())
 body['Costume']=rec['tag']
 pieces=[piece22(rig,col,data,rec) for data in rec['pieces']]
 light(col,'Copper edge',(x-.62,.33,1.04),(x,0,1.03),(1,.48,.25),34,.58)
 light(col,'Foot fill',(x+.56,-1.15,.75),(x,0,.70),(.56,.74,1),24,1.18)
 light(col,'Fabric wash',(x-.76,-1.62,1.22),(x,0,1.1),(1,.79,.61),38,1.23)
 full=camera(col,'Fitting / '+name,x,.943)
 start[i].camera=full
 next_mark=sc.timeline_markers.new('Portrait / '+name,frame=startframe+56)
 next_mark.camera=portrait
 frames.append((name,startframe,portrait['Vowel frame'],pieces[0].name))
 intro.write(f'{startframe:04}    {name}    /    {rec["tag"]}\n')
sc.frame_set(24)
for screen in A.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False
   sp.shading.type='SOLID';sp.shading.color_type='TEXTURE'
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.out).resolve()),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(Path(args.out).resolve()))
sc=bpy.context.scene
assert all(s.packed_file for s in A.sounds)
for i,(name,first,vowel,cloth) in enumerate(frames):
 sc.frame_set(vowel)
 keys=A.objects['Actor / '+name].data.shape_keys.key_blocks
 assert len(keys)==9 and keys['JawOpen'].value>.34 and keys['Body fit'].value==1
 assert len(A.objects['Rig / '+name].pose.bones)==23
 garment=A.objects[cloth]
 def sample(frame):
  sc.frame_set(frame)
  ev=garment.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
  out=np.empty((len(ev.vertices),3),'f');ev.vertices.foreach_get('co',out.ravel())
  return out
 motion=np.abs(sample(first+5)-sample(first+24)).max()
 assert motion>.0001 and sc.camera.name=='Fitting / '+name,(motion,sc.camera.name)
 print('RIG CHECK',name,'motion',motion)
 if args.proof:
  sc.render.resolution_x=args.width;sc.render.resolution_y=round(args.width*1.6)
  sc.cycles.samples=args.samples;sc.cycles.max_bounces=1;sc.cycles.use_denoising=False;sc.cycles.sample_clamp_indirect=.7;sc.cycles.sample_clamp_direct=2.1
  sc.render.filepath=args.proof+f'_{i}.png';bpy.ops.render.render(write_still=True)
print('PASS V22',len(frames),sc.frame_end)
