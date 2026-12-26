"""Bake the six streamed Short Count exteriors into Y-up GLBs.
python3 venuefront32_export.py
blender -b -t 2 --python-exit-code 1 -P skyline32_blend.py -- --fronts
blender -b /tmp/fronts32/South_Port_Fronts_V32.blend -t 2 --python-exit-code 1 -P skyline32_blend.py -- --fronts --check
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,base64,json,struct,tempfile,zipfile

root=Path(__file__).resolve().parent
out=Path(os.getenv('VENUE_FRONT_OUT','/tmp/fronts32'))
out.mkdir(exist_ok=True,parents=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
city=(root/'city28.js').read_text()
parcel=city[:city.index('function weather28')]
wing=city[city.index(' function wingSize('):city.index(' function ornaments(')]
start=city[city.index(' function tower('):city.index('  const mat=face(shape),cap=')]
insert=(root/'venuefront32.js').read_text()
case=json.loads((root/'shortcount32.json').read_text())
table=json.dumps({k:case[k] for k in ('sites','lots')})
js="""
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const count32="""+table+"""
const ward32=p=>count32.lots.findIndex(([a,b])=>a===p.a&&b===p.b)
"""+parcel+wing+"""
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,.8,.05,620)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(624,780)
renderer.toneMapping=T.ACESFilmicToneMapping
scene.background=new T.Color(0x344c5d)
const a=new T.DirectionalLight(0xffbd7a,3.7),b=new T.DirectionalLight(0x86d8ff,2.98)
a.position.set(7,5,11);b.position.set(-3,5,-1)
scene.add(a,b,new T.HemisphereLight(0x9bd4ff,0x8f8883,1.44))
const key=new T.PointLight(0xffd2a3,180,33,1.76);key.position.set(-3,6,29);scene.add(key)
const ground=new T.Mesh(new T.PlaneGeometry(460,460),new T.MeshStandardMaterial({color:0x263948,roughness:.5}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.03;scene.add(ground)
let model,mats=new Map(),batches=new Map(),owned=[]
const own=o=>(owned.push(o),o)
const panel=(m,...params)=>{
 if(!batches.has(m))batches.set(m,[])
 batches.get(m).push(params)
}
const gray=(...values)=>panel(mats.get('Casing'),...values)
const lit=(...values)=>panel(mats.get('Lighting'),...values)
const face=n=>mats.get(n)
"""+start+insert+"""
 throw Error('Missing address')
}
// Local instanced transforms are flattened per material. Reproduce the tiling
// in scene28.face with mesh UVs so importers need no shader modifications.
function assemble(root,lot){
 const V=new T.Vector3()
 for(const [m,list] of batches){
  const parts=[]
  for(const [x,y,z,w,h,d,hex=0xffffff] of list){
   const p=x-lot.x,q=z-lot.z
   if(![p,q,y,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=0)throw Error('Invalid box')
   const g=new T.BoxGeometry(w,h,d),C=new T.Color(hex)
   const {position,normal,uv}=g.attributes
   const cs=[]
   for(let k=0;k<position.count;k++){
    if(m.name==='Cladding'){
     const u=Math.abs(normal.getX(k))>.5?d:w
     uv.setXY(k,uv.getX(k)*Math.max(1,Math.floor(u/23+.54)),uv.getY(k)*Math.max(1,Math.floor(h/40+.54)))
    }
    cs.push(...C.toArray())
    V.fromBufferAttribute(position,k)
    // Exported geometry must stay within the in-game collision envelope.
    const X=V.x+p,Y=V.y+y,Z=V.z+q
    const within=(a,b,w,d,t)=>Math.abs(X-a)<=w+.001&&Math.abs(Z-b)<=d+.001&&Y<=t+.001
    const inside=within(0,0,20.5,20.5,12.45)||within(0,0,lot.w+.7,lot.d+.7,lot.height+8)||within(0,0,.48,.48,lot.height+28)||[-1,1].some(s=>{
      const [u,v]=wingSize(lot,s)
      return within(s*27,-6,9.58,22.9,u+2)||within(s*27,-12,7.36,10.26,v+3.13)
    })
    if(!inside||Y<-.001)throw Error('Outside collision volume '+[X,Y,Z]+' box '+[p,q,w,h,d])
   }
   g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
   g.translate(p,y,q);parts.push(g)
  }
  const geometry=own(mergeGeometries(parts))
  for(const g of parts)g.dispose()
  const object=new T.Mesh(geometry,m)
  object.name=root.name+' / '+m.name
  root.add(object)
 }
}
window.prepare=async i=>{
 if(model)model.removeFromParent()
 for(const o of owned)o.dispose()
 mats.clear();batches.clear();owned=[]
 const name=count32.sites[i][0],lot=parcel28(...count32.lots[i])
 const n=[0,4,1,2,5,3][i]
 const map=own(await new T.TextureLoader().loadAsync('"""+root.as_uri()+"""/visuals24/'+(48+n)+'.jpg'))
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const cover=own(new T.MeshStandardMaterial({map,emissiveMap:map,vertexColors:true,color:0x828e96,emissive:0xb5b0a8,emissiveIntensity:.78,metalness:.37,roughness:.36}))
 cover.name='Cladding';mats.set(n,cover)
 const casing=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.39}))
 const lamp=own(new T.MeshBasicMaterial({vertexColors:true}))
 for(const [k,o] of [['Casing',casing],['Lighting',lamp]]){o.name=k;mats.set(k,o)}
 model=new T.Group();model.name=name
 tower(lot,true);assemble(model,lot)
 const ext=new T.Box3().setFromObject(model,true)
 for(let y of [.12,1.67,2.5,4.7]){
  for(let x of [-2.04,-1,-.04,1,2.04]){
   let ray=new T.Raycaster(new T.Vector3(x,y,25),new T.Vector3(0,0,-1),0,24.8)
   if(ray.intersectObject(model).length)throw Error('Entry blocked '+x+' '+y)
  }
  for(let x of [-8.8,8.8]){
   let ray=new T.Raycaster(new T.Vector3(x,y,15.9),new T.Vector3(0,0,-1),0,15.8)
   if(ray.intersectObject(model).length)throw Error('Interior clipped')
  }
 }
 scene.add(model)
 const triangles=model.children.reduce((n,m)=>n+m.geometry.index.count/3,0)
 return {name,id:i+1,index:i,triangles,calls:model.children.length,height:ext.max.y}
}
window.frame=close=>{
 const h=new T.Box3().setFromObject(model).max.y
 const range=Math.max(152,h*1.62)
 if(close){cam.position.set(-4,3.1,54);cam.lookAt(0,7,18)}
 else{cam.position.set(range*.43,h*.52+range*.36,range);cam.lookAt(0,h*.46,0)}
 renderer.render(scene,cam)
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
window.saveModel=async()=>{
 const blob=new Blob([await new GLTFExporter().parseAsync(model,{binary:true,maxTextureSize:1536})])
 return new Promise(resolve=>{const file=new FileReader();file.onload=()=>resolve(file.result);file.readAsDataURL(blob)})
}
"""

with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    pth=Path(tmp)/'view.html'
    pth.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(pth.as_uri())
    assert not errors,errors
    catalog=[]
    def read(fn):
        return base64.b64decode(page.evaluate(fn).split(',')[1])
    for i in range(6):
        row=page.evaluate('prepare',i)
        print(row,flush=True)
        assert row['calls']==4 and 1600<=row['triangles']<=6000
        stem=row['name'].replace(' ','_')
        row['file']=stem+'.glb'
        (out/(stem+'.jpg')).write_bytes(read('frame(false)'))
        (out/(stem+'_entry.jpg')).write_bytes(read('frame(true)'))
        raw=read('saveModel()')
        assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
        size=struct.unpack_from('<I',raw,12)[0]
        info=json.loads(raw[20:20+size])
        assert len(info['images'])==2 and all('uri' not in m for m in info['images'])
        (out/row['file']).write_bytes(raw)
        catalog.append(row)
        assert not errors,errors
    browser.close()
manifest=out/'South_Port_Fronts_V32.json'
manifest.write_text(json.dumps(catalog,indent=2))
with zipfile.ZipFile(out/'South_Port_Fronts_GLB_V32.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for row in catalog:
        archive.write(out/row['file'],row['file'])
    archive.write(manifest,manifest.name)
    archive.writestr('Placement.txt',
        'The Ebb Line / South Port / The Short Count\n'
        'Exterior shells. The game loads an interior separately when a player approaches.\n'
        'Units in metres. Y up. Threshold at local X=0, Z=20. Passage width 4.08 m.\n'
        'Interior floor clearance 18 by 16 m. Interior centre at X=0, Y=0.062, Z=8.\n')
