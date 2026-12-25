"""Bake the editable caller shaders to native glTF albedo UVs.
    blender -b /tmp/South_Port_Cast_V22.blend -t 2 --python-exit-code 1 -P fit22_bake.py -- /tmp/bake22
"""
from pathlib import Path
import bpy,sys,json
A=bpy.data;sc=bpy.context.scene
dst=Path(sys.argv[sys.argv.index('--')+1]);dst.mkdir(parents=True,exist_ok=True)
sc.render.threads_mode='FIXED';sc.render.threads=2;sc.render.engine='CYCLES'
sc.cycles.samples=1;sc.cycles.use_denoising=False
sc.render.bake.margin=5;sc.render.bake.use_clear=True
names=json.loads((Path(__file__).parent/'cast21.json').read_text())
for i,spec in enumerate(names):
 outfile=dst/f'{i}.png'
 if outfile.is_file():continue
 bpy.ops.object.select_all(action='DESELECT')
 obj=A.objects['Actor / '+spec['name']]
 obj.select_set(True);bpy.context.view_layer.objects.active=obj
 sc.frame_set(A.objects['Portrait / '+spec['name']]['Idle frame'])
 nt=obj.active_material.node_tree;bs=nt.nodes['Principled BSDF']
 em=nt.nodes.new('ShaderNodeEmission')
 nt.links.new(bs.inputs['Base Color'].links[0].from_socket,em.inputs[0])
 nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs['Surface'])
 out=A.images.new('Baked / '+spec['name'],width=2048,height=2048,alpha=False)
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=out;nt.nodes.active=tex
 obj.data.uv_layers.active_index=0
 bpy.ops.object.bake(type='EMIT',use_selected_to_active=False,margin=5,uv_layer=obj.data.uv_layers[0].name)
 out.file_format='PNG';out.filepath_raw=str(outfile.resolve());out.save()
 print('BAKED',spec['name'],outfile,flush=True)
