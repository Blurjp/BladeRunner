"""Build the checked portable South Port model exchange archive."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import struct, hashlib,json
work=Path('/tmp')
out=Path('/mnt/data/South_Port_GLB_V24.zip')
records=[]
hours=[row.split('|') for row in Path('watch24.txt').read_text().splitlines()]
calls=[row.split('|') for row in Path('calls24.txt').read_text().splitlines()]
for folder,group,labels in [
 ('fleet24','Vehicles',[a[2] for a in hours[::3]]),
 ('stations24','Locations',[a[1] for a in hours[::3]]),
 ('relics24','Evidence',[a[0] for i,a in enumerate(hours) if i%3]),
 ('tokens24','Deliveries',[a[1] for a in calls])]:
 for i,name in enumerate(labels):
  path=work/folder/('%02d.glb'%i)
  data=path.read_bytes()
  sig,v,n,m,fmt=struct.unpack('<4sIIII',data[:20])
  assert sig==b'glTF' and v==2 and n==len(data) and fmt==0x4e4f534a
  scene=json.loads(data[20:20+m])
  assert not any('uri' in x for x in scene.get('images',[])+scene['buffers'])
  if group!='Locations':assert scene.get('animations')
  records.append((path,dict(file=group+'/'+name.replace(' ','_').replace("'",'')+'.glb',name=name,meshes=len(scene['meshes']),animations=len(scene.get('animations',[])),sha256=hashlib.sha256(data).hexdigest())))
with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=4) as z:
 for path,r in records:z.write(path,r['file'])
 z.writestr('models.json',json.dumps([r for _,r in records],indent=2))
 z.writestr('Readme.txt','The Ebb Line  /  Night Freight  /  V24\n\nImport GLB in Blender. Units are metres. Vehicles face negative Z before import. The six locations contain the furnishings and lighting. The game adds actors, objects, interactions and effects. Each object is sized as a tabletop exhibit. Vehicle animations operate the running gear and fans. Playback of the six-second object clips shows the inspection motion.\n')
 for key,path in [('Vehicles','South_Port_Fleet_V24'),('Evidence','relics24_contact'),('Deliveries','tokens24_contact')]:z.write(work/(path+'.jpg'),key+'/Index.jpg')
 for i,label in enumerate(hours[::3]):z.write(work/'stations24'/('%02d_0.jpg'%i),'Locations/'+label[1].replace(' ','_')+'.jpg')
with ZipFile(out) as z:
 assert len(records)==36 and z.testzip() is None
 for p,r in records:assert hashlib.sha256(z.read(r['file'])).hexdigest()==r['sha256']
print('Verified',len(records),'files',out.stat().st_size)
