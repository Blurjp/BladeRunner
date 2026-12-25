import bpy as b,os
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
for src,offset in [('Transit_V13.blend',0),('Cabins_V13.blend',66)]:
 with b.data.libraries.load(os.path.abspath(src),link=False) as (a,z):
  z.collections=list(a.collections)
 for col in z.collections:
  sc.collection.children.link(col)
  for ob in col.objects:
   if not ob.parent:ob.location.y+=offset
labels=['Alloy','Thermal','Treadplate','Rain lacquer','Upholstery','Avionics','Brushed steel','Rubber','Road','Windows','Wool','Intake']
def master(i):
 im=b.data.images.load(os.path.abspath('maps/'+str(i)+'.png'),check_existing=True)
 im.name=labels[i]+' 2K'
 if not im.packed_file:im.pack()
 return im
for m in b.data.materials:
 if not m.use_nodes:continue
 for n in m.node_tree.nodes:
  if n.type=='TEX_IMAGE' and n.image:
   n.image=master(int(n.image.name.split('.')[0]))
for im in list(b.data.images):
 if not im.users:b.data.images.remove(im)
tex=master(10)
for j,name in enumerate(['Eli','Mara','Rowan','Jett','Lev','Vale']):
 old=set(b.data.objects)
 b.ops.import_scene.gltf(filepath=os.path.abspath(name+'.glb'))
 col=b.data.collections.new('Cast / '+name);sc.collection.children.link(col)
 for ob in set(b.data.objects)-old:
  for c in list(ob.users_collection):c.objects.unlink(ob)
  col.objects.link(ob)
  if not ob.parent:ob.location.x+=(j-2.5)*1.45;ob.location.y-=14
  if ob.type!='MESH':continue
  for mat in ob.data.materials:
   mat.name=name+' / Tailored'
   nt=mat.node_tree;nodes=nt.nodes;bs=nodes.get('Principled BSDF')
   if not bs or not bs.inputs['Base Color'].is_linked:continue
   oldlink=bs.inputs['Base Color'].links[0].from_socket
   def node(t,x,y):
    n=nodes.new('ShaderNode'+t);n.location=(x,y);return n
   def link(a,d):nt.links.new(a,d)
   coord=node('TexCoord',-1650,-1080)
   sep=node('SeparateXYZ',-1390,-1420);link(coord.outputs['Generated'],sep.inputs[0])
   comb=node('CombineXYZ',-1190,-1050)
   for k,axis in enumerate([0,2,1]):link(sep.outputs[axis],comb.inputs[k])
   sca=node('VectorMath',-961,-1030);sca.operation='MULTIPLY';sca.inputs[1].default_value=(2,4,2)
   link(comb.outputs[0],sca.inputs[0])
   yarn=node('TexImage',-710,-1030);yarn.image=tex;link(sca.outputs[0],yarn.inputs[0])
   mask=node('ValToRGB',-930,-1470);link(sep.outputs[2],mask.inputs[0])
   ramp=mask.color_ramp;ramp.elements[0].position=.34;ramp.elements[1].position=.44;ramp.elements[1].color=(.13,.13,.13,1)
   ramp.elements.new(.735).color=(.13,.13,.13,1);ramp.elements.new(.795).color=(0,0,0,1)
   mix=node('MixRGB',-320,-1040);mix.blend_type='OVERLAY';link(mask.outputs[0],mix.inputs[0]);link(oldlink,mix.inputs[1]);link(yarn.outputs[0],mix.inputs[2]);link(mix.outputs[0],bs.inputs['Base Color'])
sc.frame_set(1)
for a in b.data.actions:a.use_fake_user=True
for im in b.data.images:
 if im.source=='FILE' and not im.packed_file:im.pack()
b.ops.object.select_all(action='DESELECT')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('South_Port_Master_V13.blend'),compress=True)
