"""Bake all per-instance transforms and colours into meshes before GLB export.
python3 venue_export32.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P venue_export32.py --
blender -b /tmp/venueRooms32/South_Port_Venues_V32.blend -t 2 --python-exit-code 1 -P venue_export32.py -- --check
"""
from pathlib import Path
import base64,json,os,shutil,struct,sys,tempfile,zipfile
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
out=Path(os.environ.get('VENUES_OUT','/tmp/venueRooms32'))
out.mkdir(exist_ok=True,parents=True)
title='South_Port_Venues_V32'
book=json.loads((root/'shortcount32.json').read_text())
names=[place[0].replace(' ','_') for place in book['sites']]
views=[[[0,1.7,6.64,-1.23,1.48,-3.36],[-2.18,1.69,-.83,-4.91,1.18,-3.35]] for _ in names]

def game():
    from playwright.sync_api import sync_playwright
    maps={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
    js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const count32="""+json.dumps(book)+"""
const views="""+json.dumps(views)+"""
"""+'\n'.join((root/(name+'.js')).read_text() for name in ['venue32','parlors32','quays32'])+"""
const sc=new T.Scene(),V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(812,457)
renderer.shadowMap.enabled=true
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.07
const cam=new T.PerspectiveCamera(66,812/457,.025,120)
sc.background=new T.Color(0x324550)
sc.add(new T.HemisphereLight(0xbbdef6,0x675343,.97))
let idx,model
window.validate=async i=>{
 idx=i;model=venue32(i);await model.ready
 const obj=model.root
 sc.add(obj);model.step(.245,-1)
 model.trigger(.3);model.step(1.58,0);obj.updateMatrixWorld(true)
 const walk=(x,z,pad=.32)=>Math.abs(x)<=9-pad&&Math.abs(z)<=8-pad&&!model.walls.some(([a,b,w,h])=>Math.abs(a-x)<w+pad&&Math.abs(b-z)<h+pad)
 const q=[model.spawn],points=new Set(),reached=new Set()
 for(let k=0;k<q.length;k++){
  const [x,z]=q[k]
  if(!walk(x,z))throw Error('Blocked route')
  model.spots.forEach((p,n)=>{if(Math.hypot(p.x-x,p.z-z)<.13)reached.add(n)})
  for(let [a,b] of [[x+.125,z],[x-.125,z],[x,z+.125],[x,z-.125]]){
   const key=Math.round(a*8)*1024+Math.round(b*8)
   if(points.has(key)||!walk(a,b))continue
   points.add(key);q.push([a,b])
  }
 }
 if(reached.size!==3||!model.spots.every(p=>walk(p.x,p.z)))throw Error('Clue inaccessible in '+obj.name+' '+[...reached])
 const batches=[],remove=[],keep=[]
 obj.traverse(o=>{
  if(o.isInstancedMesh)batches.push(o)
  if(o.isHemisphereLight)remove.push(o)
 })
 for(const item of remove)item.removeFromParent()
 let instances=0,triangles=0
 const mx=new T.Matrix4(),color=new T.Color()
 for(const src of batches){
  const bits=[],mtl=src.material.clone()
  mtl.vertexColors=true;keep.push(mtl)
  for(let n=0;n<src.count;n++){
   const g=src.geometry.clone()
   src.getMatrixAt(n,mx);src.getColorAt(n,color)
   color.multiplyScalar(1/Math.max(1,color.r,color.g,color.b))
   if(!(mx.determinant()>0))throw Error('Negative scale '+src.name+' '+n)
   g.applyMatrix4(mx)
   const attr=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
   for(let j=0;j<attr.count;j++)attr.setXYZ(j,color.r,color.g,color.b)
   g.setAttribute('color',attr);bits.push(g)
   instances++;triangles+=g.index.count/3
  }
  const merged=mergeGeometries(bits)
  if(!merged||!merged.attributes.color)throw Error('Batch failed')
  keep.push(merged)
  const mesh=new T.Mesh(merged,mtl)
  mesh.name=src.name;mesh.position.copy(src.position);mesh.quaternion.copy(src.quaternion);mesh.scale.copy(src.scale)
  mesh.castShadow=src.castShadow;mesh.receiveShadow=src.receiveShadow
  src.parent.add(mesh);src.removeFromParent()
  for(const g of bits)g.dispose()
 }
 obj.traverse(o=>{
  if(o.isInstancedMesh)throw Error('Unpacked instancing')
  if(o.isMesh)for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('NaN '+o.name)
  if(o.isSpotLight){
   // glTF spots point down the local -Z axis.
   o.lookAt(o.target.position)
  }
 })
 obj.updateMatrixWorld(true)
 const frame=new T.Box3().setFromObject(obj,true)
 model.keep=keep
 return {triangles,instances,frame,walkable:points.size,spots:model.spots.map(({x,z,lookX,lookY,lookZ})=>({x,z,lookX,lookY,lookZ})),walls:model.walls}
}
window.frame=n=>{
 const [x,y,z,u,v,w]=views[idx][n];cam.position.set(x,y,z);cam.lookAt(u,v,w)
 renderer.render(sc,cam)
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
window.getGLB=async()=>{
 const bytes=await new GLTFExporter().parseAsync(model.root,{binary:true,maxTextureSize:2048})
 model.dispose()
 for(const child of model.keep)child.dispose()
 return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        path=Path(td)/'venues.html'
        path.write_text('<!doctype html><meta charset=utf-8><script type=importmap>'+json.dumps(maps)+'</script><script type=module>'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium')),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
        tab=b.new_page()
        errors=[]
        tab.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:800])))
        tab.on('console',lambda e:(errors.append(e.text),print(e.text[:500])) if e.type=='error' else None)
        tab.goto(path.as_uri());tab.wait_for_function('!!window.getGLB')
        specs={}
        for i,name in enumerate(names):
            s=tab.evaluate('validate(%s)'%i)
            print(name,{k:v for k,v in s.items() if k not in ('walls','spots')},flush=True)
            specs[name]={k:s[k] for k in ('walls','spots')}
            for j in range(2):
                (out/f'venue_{i}_{j}.jpg').write_bytes(base64.b64decode(tab.evaluate('frame(%s)'%j).split(',')[1]))
            raw=base64.b64decode(tab.evaluate('getGLB()').split(',')[1])
            assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
            doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
            assert len(doc['images'])>=2 and all('bufferView' in img for img in doc['images'])
            assert any('COLOR_0' in primitive['attributes'] for mesh in doc['meshes'] for primitive in mesh['primitives'])
            assert 'EXT_mesh_gpu_instancing' not in doc.get('extensionsUsed',[])
            (out/(name+'.glb')).write_bytes(raw)
            print('Exported',len(raw),'bytes.')
        b.close()
        assert not errors
    with zipfile.ZipFile(out/'South_Port_Venues_GLB_V32.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
        for name in names:z.write(out/(name+'.glb'),name+'.glb')
        z.writestr('Placement.json',json.dumps({'origin':'Centre of room at floor height. Metres, +Y up, -Z forward. Walls are [x, z, halfWidth, halfDepth] inside the shell. Entrance faces +Z. Floor extends to z=12.','width':18,'depth':16,'spawn':[0,6.6],'rooms':specs},indent=2))
        z.writestr('Readme.txt','The Ebb Line / South Port venues\n\nSix public interiors. All transforms and per-instance colours are baked into the geometry. Static poses show the props about a second into their action. The live interactions, characters and exterior buildings run in the game.\n')

if __name__=='__main__':
    if 'bpy' in sys.modules:
        from suites32_export import author
        author(out,names,views,title)
    else:game()
