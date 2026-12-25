# Run with Blender 4.3 from this directory
import bpy as B,os,math
factors={}
def finish(obj,c,name):
 mesh=obj.data
 interior=name.endswith('Deck') or name=='Line09'
 palette={'paint':3,'wine':3,'rubber':7,'steel':6,'ivory':0,'graphite':1,'deck':2,'cloth':4,'teal':6,'midnight':11,'suede':4,'foam':4,'blue':0,'orange':0}
 if interior:
  palette.update(ivory=6,teal=4 if name=='Line09' else 6,graphite=2 if name=='Line09' else (5 if name=='OrbitalDeck' else 1),blue=4,orange=6)
 idx=palette.get(c)
 if idx is None:return
 base=mesh.materials[0];key=base.name+' / '+str(idx)
 mat=B.data.materials.get(key)
 if not mat:
  mat=base.copy();mat.name=key
  tree=mat.node_tree
  tex=tree.nodes.new('ShaderNodeTexImage');tex.location=(-775,340)
  im=B.data.images.load(os.path.abspath('maps/'+str(idx)+'.jpg'),check_existing=True)
  if not im.packed_file:im.pack()
  tex.image=im
  bs=tree.nodes.get('Principled BSDF');bs.location=(0,320)
  color=bs.inputs['Base Color']
  rgb=tuple(color.default_value)
  if c in ('ivory','deck','midnight','graphite','rubber','steel'):
   rgb={'ivory':(.98,.98,.95,1),'deck':(.7,.8,.93,1),'midnight':(.23,.3,.4,1),'graphite':(.55,.62,.7,1),'rubber':(.22,.22,.22,1),'steel':(.56,.61,.69,1)}[c]
  else:rgb=tuple(min(1,v*(3 if idx in (3,4) else 1.5)+.013) for v in rgb[:3])+(1,)
  factors[key]=rgb
  mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=rgb;mix.location=(-357,320)
  tree.links.new(tex.outputs[0],mix.inputs[1]);tree.links.new(mix.outputs[0],color)
  bump=tree.nodes.new('ShaderNodeBump');bump.location=(-340,-70);bump.inputs['Strength'].default_value=.26;bump.inputs['Distance'].default_value=.003 if idx==3 else .009
  tree.links.new(tex.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
 mesh.materials[0]=mat
 uv=mesh.uv_layers.new(name='PanelUV')
 scale=[3.9,1.61,1.94,1.25,.83,1.54,2.52,.41,1,1,1,.95][idx]
 for f in mesh.polygons:
  axis=max(range(3),key=lambda i:abs(f.normal[i]))
  u,v=[(1,2),(0,2),(0,1)][axis]
  for k in f.loop_indices:
   pt=mesh.vertices[mesh.loops[k].vertex_index].co
   uv.data[k].uv=(pt[u]/scale,pt[v]/scale)
for script in ('studio12.py','cabin_studio.py'):
 src=open(script).read().replace('V12.blend','V13.blend').replace('  if part in','  finish(obj,c,name)\n  if part in')
 src=src.replace(' B.context.view_layer.objects.active=root',""" B.context.view_layer.objects.active=root
 for o in col.objects:
  if o.type=='MESH' and not o.modifiers and o.data.materials[0].name.split(' ')[0] in ('foam','cloth','suede','teal'):
   mod=o.modifiers.new('Padded edges','BEVEL');mod.width=.026;mod.segments=3;mod.harden_normals=True""")
 exec(src,{'finish':finish})
# Reconcile the exporter with the packed Blender materials. A bump height map
# must not be interpreted as an RGB tangent-space normal map.
import struct,json
for model in ['Kestrel','Vesper','Undertow','Solstice','Albatross','Line09','OrbitalDeck','JetDeck']:
 path=model+'.glb'
 data=open(path,'rb').read()
 end=20+struct.unpack_from('<I',data,12)[0]
 doc=json.loads(data[20:end])
 for mat in doc['materials']:
  if ' / ' not in mat['name']:continue
  material,slot=mat['name'].split(' / ')
  block=mat['pbrMetallicRoughness']
  base=mat.get('normalTexture')
  if base:del mat['normalTexture']
  block['baseColorFactor']=list(factors[mat['name']])
 extra=data[end:]
 header=json.dumps(doc,separators=(',',':')).encode()
 header+=b' '*(-len(header)%4)
 open(path,'wb').write(struct.pack('<4sIII4s',b'glTF',2,20+len(header)+len(extra),len(header),b'JSON')+header+extra)
