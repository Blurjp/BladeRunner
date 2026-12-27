"""Run with Blender 4.3 in background. Input folder is the argument after --."""
import bpy,sys,json,re,math,os
from mathutils import Matrix,Vector
from pathlib import Path
from array import array
base=Path(sys.argv[sys.argv.index('--')+1])
out=base/'Vehicles'
out.mkdir(parents=True,exist_ok=True)
def clear():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.context.scene.unit_settings.system='METRIC'
def material(name,params):
 m=bpy.data.materials.new('VA_'+re.sub('[^A-Za-z0-9]','_',name))
 m.use_nodes=True
 tree=m.node_tree
 v=tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Paint';v.location=(-480,240)
 p=tree.nodes.get('Principled BSDF')
 tree.links.new(v.outputs['Color'],p.inputs['Base Color'])
 p.inputs['Metallic'].default_value=params['metal']
 p.inputs['Roughness'].default_value=params['rough']
 p.inputs['Coat Weight'].default_value=params['clear']
 if params['light']:
  tree.links.new(v.outputs['Color'],p.inputs['Emission Color'])
  p.inputs['Emission Strength'].default_value=2.2
 return m
def mesh(name,r,mat):
 m=bpy.data.meshes.new(name)
 ix=r['tri']
 m.from_pydata(r['xyz'],[],list(zip(ix[::3],ix[1::3],ix[2::3])))
 m.update()
 attr=m.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
 attr.data.foreach_set('color',array('f',(c for rgb in r['clr'] for c in (*rgb,1.0))))
 m.materials.append(mat)
 m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
 if r.get('n'):m.normals_split_custom_set_from_vertices(r['n'])
 return m
def bounds(parts):
 xyz=[obj.matrix_world@Vector(p) for obj in parts if obj.type=='MESH' for p in obj.bound_box]
 return [round(max(v[k] for v in xyz)-min(v[k] for v in xyz),4) for k in range(3)]
report={}
for car in ('Cinder','Patrol','Meridian'):
 clear()
 source=json.loads((base/(car+'.json')).read_text())
 palette={n:material(n,spec) for n,spec in source['mats'].items()}
 nodes=[]
 for r in source['rows']:
  m=mesh(r['name'],r,palette[r['mat']]) if 'mat' in r else None
  obj=bpy.data.objects.new(r['name'],m);bpy.context.scene.collection.objects.link(obj)
  if r['parent']>=0:obj.parent=nodes[r['parent']]
  obj.matrix_local=Matrix([r['m'][i:i+4] for i in range(0,16,4)])
  if m is None:obj.empty_display_size=.065
  nodes.append(obj)
 bpy.context.view_layer.update()
 dims=bounds(nodes)
 assert 4<dims[0]<6 and 1.8<dims[1]<2.8 and 1.15<dims[2]<2.2,dims
 assert len([o for o in nodes if o.name.startswith('Rotating assembly')])==4
 bpy.ops.object.select_all(action='DESELECT')
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    view=area.spaces.active
    view.overlay.show_overlays=False
    view.shading.color_type='VERTEX'
    view.region_3d.view_distance=8.5
    view.region_3d.view_location=(0,0,.72)
    view.region_3d.view_rotation=Vector((6,6,-2.9)).to_track_quat('-Z','Y')
 path=out/('SM_Vale_'+car)
 bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')),compress=True)
 bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')),export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_animations=False)
 # Static interchange model has one scene-level transform and named PBR slots.
 # The hierarchical edit file above retains the separate wheel/wing pivots.
 bpy.ops.object.select_all(action='DESELECT')
 objects=[o for o in nodes if o.type=='MESH']
 for o in objects:o.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bpy.ops.object.join()
 merged=bpy.context.active_object
 merged.name=path.stem
 merged.data.name=path.stem
 assert merged.data.color_attributes.get('Paint')
 assert all(abs(a-b)<.001 for a,b in zip(dims,bounds([merged])))
 count=len(merged.data.polygons)
 slots={m.name:source['mats'][n] for n,m in palette.items()}
 assert len(merged.data.materials)==len(slots)
 bpy.ops.export_scene.fbx(filepath=str(path.with_suffix('.fbx')),use_selection=True,object_types={'MESH'},apply_unit_scale=True,apply_scale_options='FBX_SCALE_NONE',axis_forward='-Y',axis_up='Z',mesh_smooth_type='FACE',colors_type='SRGB',bake_anim=False,add_leaf_bones=False)
 report[path.stem]=dict(dimensions_m=dims,triangles=count,materials=slots)
 clear()
 bpy.ops.import_scene.fbx(filepath=str(path.with_suffix('.fbx')),use_anim=False)
 back=[x for x in bpy.context.scene.objects if x.type=='MESH']
 assert len(back)==1 and back[0].data.color_attributes and len(back[0].data.polygons)==count
 assert set(m.name for m in back[0].data.materials)==set(slots)
 assert all(abs(a-b)<.015 for a,b in zip(dims,bounds(back))),bounds(back)
 clear()
 bpy.ops.import_scene.gltf(filepath=str(path.with_suffix('.glb')))
 gltf=[x for x in bpy.context.scene.objects if x.type=='MESH']
 assert all(abs(a-b)<.015 for a,b in zip(dims,bounds(gltf))),bounds(gltf)
 assert all(x.data.color_attributes for x in gltf)
 print('VALE ROUND TRIP',car,dims,count,len(slots))
(out/'manifest.json').write_text(json.dumps(report,indent=2)+'\n')
