from pathlib import Path
import json,struct
for p in sorted(Path('.').glob('*.glb')):
 b=p.read_bytes()
 d=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 print(p.stem,len(d.get('images',[])),sum('baseColorTexture' in m.get('pbrMetallicRoughness',{}) for m in d['materials']),sum(d['accessors'][j['indices']]['count']//3 for m in d['meshes'] for j in m['primitives']),len(d.get('animations',[])))
