"""Generate lower-cost exchange meshes while preserving exact facial geometry.
python fit22_lod.py /tmp/South_Port_GLB_V22 /tmp/South_Port_Runtime_V22
Requires NumPy and VTK. All binary texture payloads and clips are copied.
"""
import json,sys,struct,numpy as np
from pathlib import Path
from vtkmodules.vtkCommonCore import vtkPoints
from vtkmodules.vtkCommonDataModel import vtkPolyData,vtkCellArray
from vtkmodules.vtkFiltersCore import vtkDecimatePro
from vtkmodules.util.numpy_support import numpy_to_vtk,numpy_to_vtkIdTypeArray,vtk_to_numpy

def simplify(xyz,faces,n):
 # Never decimate a triangle touching a head or hand. Lock UV boundaries
 # on the remaining surface so disconnected islands continue to meet.
 if n>=len(faces):return faces
 flex=(xyz[:,1]<1.50)&(np.abs(xyz[:,0])<.399)
 mask=flex[faces].all(axis=1)
 fixed=faces[~mask];movable=faces[mask]
 points=vtkPoints();points.SetData(numpy_to_vtk(xyz,deep=True))
 def ids(a):return numpy_to_vtkIdTypeArray(a.astype('i8'),deep=True)
 cells=vtkCellArray()
 cells.SetData(ids(np.arange(len(movable)+1)*3),ids(movable.flatten()))
 poly=vtkPolyData();poly.SetPoints(points);poly.SetPolys(cells)
 source=ids(np.arange(len(xyz)));source.SetName('Source')
 poly.GetPointData().AddArray(source)
 dec=vtkDecimatePro();dec.SetInputData(poly)
 dec.PreserveTopologyOn();dec.SplittingOff();dec.BoundaryVertexDeletionOff()
 dec.SetFeatureAngle(72)
 dec.SetTargetReduction(min(.94,(len(faces)-n)/len(movable)))
 dec.Update();out=dec.GetOutput()
 orig=vtk_to_numpy(out.GetPointData().GetArray('Source'))
 assert np.array_equal(xyz[orig],vtk_to_numpy(out.GetPoints().GetData()))
 new=orig[vtk_to_numpy(out.GetPolys().GetConnectivityArray()).reshape(-1,3)]
 return np.concatenate([fixed,new])

sizes={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
fmt={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
def convert(src,dst,spec):
 data=src.read_bytes();count=struct.unpack_from('<I',data,12)[0]
 doc=json.loads(data[20:20+count]);raw=data[28+count:]
 name=spec['name']
 oldattrs=doc['accessors'];oldviews=doc['bufferViews']
 binary=bytearray();attrs=[];views=[]
 def payload(b,target=None):
  view={'buffer':0,'byteOffset':len(binary),'byteLength':len(b)}
  if target:view['target']=target
  binary.extend(b);binary.extend(bytes(-len(binary)%4));views.append(view)
  return len(views)-1
 def decode(ix):
  acc=oldattrs[ix];dim=sizes[acc['type']];dtype=fmt[acc['componentType']]
  def unpack(part,count,typ):
   v=oldviews[part['bufferView']]
   assert 'byteStride' not in v
   return np.frombuffer(raw,dtype=typ,count=count,offset=v.get('byteOffset',0)+part.get('byteOffset',0))
  if 'bufferView' in acc:
   values=unpack(acc,acc['count']*dim,dtype).reshape(-1,dim)
  else:values=np.zeros((acc['count'],dim),dtype=dtype)
  if 'sparse' in acc:
   part=acc['sparse'];n=part['count'];idx=part['indices']
   values=values.copy()
   values[unpack(idx,n,fmt[idx['componentType']])]=unpack(part['values'],n*dim,dtype).reshape(-1,dim)
  return values
 def put(ix,value,target=None):
  srcacc=oldattrs[ix]
  value=value.astype(fmt[srcacc['componentType']],copy=False).reshape(-1,sizes[srcacc['type']])
  acc={'count':len(value),'type':srcacc['type'],'componentType':srcacc['componentType']}
  if 'normalized' in srcacc:acc['normalized']=srcacc['normalized']
  if 'min' in srcacc:acc.update(min=value.min(axis=0).tolist(),max=value.max(axis=0).tolist())
  acc['bufferView']=payload(value.tobytes(),target)
  attrs.append(acc)
  return len(attrs)-1
 body=doc['meshes'][0]['primitives'][0]
 clothes=doc['meshes'][1]['primitives']
 hair=next(q for q in clothes if doc['materials'][q['material']]['name'].startswith('Hair /'))
 def faces(part):return decode(part['indices']).reshape(-1,3)
 def subset(part,tri):
  old,new=np.unique(tri.flatten(),return_inverse=True)
  part['indices']=put(part['indices'],new,34963)
  for group in [part['attributes']]+part.get('targets',[]):
   for key,ix in group.items():
    original=decode(ix)
    group[key]=put(ix,original[old],34962)
  return old
 static=sum(len(faces(q)) for q in clothes if q!=hair)
 # Thin complete fibers on an even stride across the sculpted guides.
 # Guide tubes have four sides, or eight triangles per longitudinal step.
 strands=spec['hairGuides'];steps=np.array([(len(s)-1)*8 for s in strands])
 ranges=np.concatenate([[0],np.cumsum(steps)])
 tubes=faces(hair);assert len(tubes)==ranges[-1]
 hairbudget=2450 if name=='Grace Ito' else 3100
 stride=max(1,int(np.ceil(len(tubes)/hairbudget)))
 selected=np.arange(stride//2,len(steps),stride)
 fibers=np.concatenate([tubes[ranges[j]:ranges[j+1]] for j in selected])
 rawbody=faces(body);xyz=decode(body['attributes']['POSITION'])
 target=48100-static-len(fibers)
 reduced=simplify(xyz,rawbody,target)
 total=len(reduced)+static+len(fibers)
 assert 30000<=total<=50000,(name,total)
 assert np.array_equal(rawbody[(xyz[rawbody,1]>=1.5).any(axis=1)],
                       reduced[(xyz[reduced,1]>=1.5).any(axis=1)])
 old=subset(body,reduced)
 assert np.all(np.isin(np.unique(rawbody[(xyz[rawbody,1]>=1.5).any(axis=1)]),old))
 for q in clothes:
  subset(q,fibers if q==hair else faces(q))
 copies={}
 def keep(ix):
  if ix not in copies:copies[ix]=put(ix,decode(ix))
  return copies[ix]
 for skin in doc['skins']:skin['inverseBindMatrices']=keep(skin['inverseBindMatrices'])
 for action in doc['animations']:
  for s in action['samplers']:
   for key in ('input','output'):s[key]=keep(s[key])
 for img in doc['images']:
  v=oldviews[img['bufferView']];offset=v.get('byteOffset',0)
  img['bufferView']=payload(raw[offset:offset+v['byteLength']])
 doc['asset']['generator']='The Ebb Line / Runtime 22'
 doc['accessors']=attrs;doc['bufferViews']=views;doc['buffers'][0]['byteLength']=len(binary)
 meta=json.dumps(doc,separators=(',',':')).encode('utf8');meta+=b' '*(-len(meta)%4)
 dst.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(binary),len(meta),b'JSON')+
  meta+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
 record={'name':name,'body':len(reduced),'wardrobe':static,'hair':len(fibers),'total':total,
         'headTriangles':int((xyz[rawbody,1]>=1.5).any(axis=1).sum())}
 print(record,flush=True);return record
if __name__=='__main__':
 src,dst=map(Path,sys.argv[1:3])
 assert src.resolve()!=dst.resolve()
 dst.mkdir(parents=True,exist_ok=True)
 records=[]
 for role in json.loads((Path(__file__).parent/'cast21.json').read_text()):
  filename=role['name'].replace(' ','_')+'.glb'
  records.append(convert(src/filename,dst/filename,role))
 (dst/'triangles.json').write_text(json.dumps(records,indent=2)+'\n')
