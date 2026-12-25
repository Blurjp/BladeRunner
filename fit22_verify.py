"""Reimport all six final GLBs with their real embedded maps and actions.
    blender -b --factory-startup -t 2 --python-exit-code 1 -P fit22_verify.py -- /tmp/South_Port_GLB_V22
"""
import bpy,sys,numpy as np
from pathlib import Path
sources=sorted(Path(sys.argv[sys.argv.index('--')+1]).glob('*.glb'))
assert len(sources)==6
for path in sources:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(path),merge_vertices=False)
 A=bpy.data;sc=bpy.context.scene
 rigs=[o for o in sc.objects if o.type=='ARMATURE']
 assert len(rigs)==1 and len(rigs[0].data.bones)==23
 arm=rigs[0]
 meshes=[o for o in sc.objects if o.type=='MESH' and o.parent==arm]
 assert len(meshes)>=2
 body=next(o for o in meshes if o.data.shape_keys)
 assert set(['JawOpen','Smile','BrowRaise','Blink','Round','Wide'])<=set(body.data.shape_keys.key_blocks.keys())
 assert all(any(m.type=='ARMATURE' and m.object==arm for m in o.modifiers) for o in meshes)
 assert all(any(a.name.startswith(k) for a in A.actions) for k in ('Idle','Walk','Talk','Run'))
 assert any('Baked' in tex.name and tex.size[0]==2048 for tex in A.images)
 cloth=next(o for o in meshes if o!=body)
 def posed(frame):
  sc.frame_set(frame)
  ev=cloth.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
  v=np.empty((len(ev.vertices),3),'f');ev.vertices.foreach_get('co',v.ravel())
  return v
 arm.animation_data_clear()
 arm.animation_data_create().action=next(a for a in A.actions if a.name.startswith('Walk'))
 motion=np.abs(posed(1)-posed(9)).max()
 assert np.isfinite(motion) and motion>.001
 print('IMPORTED',path.name,len(A.images),'maps',len(A.actions),'actions',len(body.data.vertices),'body vertices',len(cloth.data.vertices),'costume vertices','motion',float(motion),flush=True)
