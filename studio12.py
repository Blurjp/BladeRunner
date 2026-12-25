import bpy as B,json,os,math,bmesh
B.ops.wm.read_factory_settings(use_empty=True)
B.context.preferences.edit.use_global_undo=False
mats={}
for i,name in enumerate(['Kestrel','Vesper','Undertow','Solstice','Albatross']):
 data,parts=json.load(open(name+'.json'))
 col=B.data.collections.new(name);B.context.scene.collection.children.link(col)
 root=B.data.objects.new(name,None);col.objects.link(root)
 B.ops.object.select_all(action='DESELECT');root.select_set(True);parents={}
 for key,(v,f) in parts.items():
  part,c=key.split('|');x=y=z=0
  if part.startswith('Wheel'):
   x=(1.475 if i==0 else 2.195)*(1 if part[5]=='F' else -1);y=.389;z=.916*(1 if part[6]=='L' else -1)
  if part not in parents:
   group=parents[part]=B.data.objects.new(part,None);col.objects.link(group);group.parent=root;group.location=(x,-z,y);group.select_set(True)
  if c not in mats:
   m=mats[c]=B.data.materials.new(c);m.use_nodes=True
   a=data[c];rgb=tuple((n/255)**2.2 for n in bytes.fromhex(a[0]))+(1,)
   m.diffuse_color=rgb;t=m.node_tree.nodes.get('Principled BSDF').inputs
   t['Base Color'].default_value=rgb;t['Metallic'].default_value=a[1];t['Roughness'].default_value=a[2]
   if len(a)==4:t['Emission Color'].default_value=rgb;t['Emission Strength'].default_value=a[3]
  mesh=B.data.meshes.new(key);mesh.from_pydata([(X-x,z-Z,Y-y) for X,Y,Z in v],[],f);mesh.validate();mesh.update()
  bm=bmesh.new();bm.from_mesh(mesh)
  for edge in bm.edges:
   if edge.is_manifold and edge.calc_face_angle()>math.radians(39):edge.smooth=False
  for face in bm.faces:face.smooth=True
  bm.to_mesh(mesh);bm.free();mesh.materials.append(mats[c])
  obj=B.data.objects.new(key,mesh);col.objects.link(obj);obj.parent=parents[part];obj.select_set(True)
  if part in ['Interior','NearWall','Shell'] or c in ['steel','graphite','bronze','bright']:
   mod=obj.modifiers.new('Edge highlights','BEVEL');mod.width=.015 if i>=2 else .003;mod.limit_method='ANGLE';mod.angle_limit=math.radians(46);mod.segments=2;mod.harden_normals=True
 B.context.view_layer.objects.active=root
 B.ops.export_scene.gltf(filepath=os.path.abspath(name+'.glb'),use_selection=True,export_apply=True,export_format='GLB')
 root.location=[(-5,-7,0),(5,-7,0),(0,0,1.2),(0,15,1),(0,41,1)][i]
B.ops.object.select_all(action='DESELECT')
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('Transit_V12.blend'),compress=True)
