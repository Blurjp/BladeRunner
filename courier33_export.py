"""Export Nightjar's moving assemblies, then validate aboard and outside.
python3 courier33_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P courier33_blend.py --
blender -b /tmp/courier33/Nightjar_V33.blend -t 2 --python-exit-code 1 -P courier33_blend.py -- --check
"""
from pathlib import Path
import os,math,struct,json,tempfile,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(os.getenv('NIGHTJAR_OUT','/tmp/courier33'))
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1000/610,.086,640),pictures13=[]
pictures13[96]=new Image()
pictures13[96].src='"""+root.as_uri()+"""/visuals21/18.jpg'
"""+lighting+'\n'+(root/'courier33.js').read_text()+"""
renderer.setSize(1000,610)
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02
const rim=new T.DirectionalLight(0x5bd2ff,3.15),key=new T.DirectionalLight(0xffd19d,2.27)
rim.position.set(-22,3,12);key.position.set(22,28,-17)
key.castShadow=true;key.shadow.bias=-.00019;key.shadow.normalBias=.018
key.shadow.mapSize.set(1536,1536)
Object.assign(key.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:1,far:104})
key.shadow.camera.updateProjectionMatrix()
renderer.shadowMap.enabled=true
scene.add(rim,key,key.target,new T.HemisphereLight(0xc5e4ff,0x745d45,.88))
scene.background=new T.Color(0x13232d)
scene.fog=new T.Fog(0x304d5e,46,115)
const wash=new T.PointLight(0xff9842,185,25,1.75),wash2=new T.PointLight(0x54c4e3,260,28,1.71)
wash.position.set(12,4.4,15);wash2.position.set(9,-.18,-10)
scene.add(wash,wash2)
let boat
window.prepare=async()=>{
 await pictures13[96].decode()
 scene.environment=probe17(96);scene.environmentIntensity=.77
 boat=courier33()
 scene.add(boat.root)
 let info={calls:0,triangles:0,tracks:boat.moving.length}
 boat.root.traverse(o=>{
  if(!o.isMesh||o.name==='Jet wash')return
  info.calls++;info.triangles+=o.geometry.index.count/3
  for(let a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('non-finite mesh '+o.name)
 })
 if(info.calls>72)throw Error('call budget exceeded')
 for(let j=0;j<=16;j++){
  boat.step(j/8,j/16)
  const b=new T.Box3()
  boat.root.updateMatrixWorld()
  boat.root.traverse(o=>{
   if(o.isMesh&&o.name!=='Jet wash')b.expandByObject(o,true)
  })
  if(b.max.y>6.5||b.min.y<-6.5||b.min.x<-15.5||b.max.x>15.5||b.min.z< -24.01||b.max.z>24)throw Error('oversize '+JSON.stringify(b))
  if(j===16)info.bound=b
 }
 boat.step(.2,true,true)
 if(boat.root.children[0].visible||!boat.root.children[1].visible)throw Error('cabin mode')
 boat.step(.2,false,false)
 return info
}
window.frame=(x,y,z,ax,ay,az,t=.04,k=0,inside=false)=>{
 boat.step(t,k,inside)
 cam.position.set(x,y,z);cam.lookAt(ax,ay,az);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 return renderer.domElement.toDataURL('image/jpeg',.97)
}
window.pack=async()=>{
 let times=Array.from({length:97},(_,i)=>i/24)
 const keys=boat.moving.map(([obj,n])=>{
  let a=[]
  for(let t of times){boat.step(t,Math.sin(t*Math.PI/4)**2);a.push(...(n==='position'?obj.position:obj.quaternion).toArray())}
  return n==='position'?new T.VectorKeyframeTrack(obj.uuid+'.position',times,a):new T.QuaternionKeyframeTrack(obj.uuid+'.quaternion',times,a)
 })
 const clip=new T.AnimationClip('Nightjar · terminal approach',4,keys)
 boat.step(0,0)
 boat.root.traverse(o=>{if(o.name==='Jet wash')o.visible=false})
 const raw=await new GLTFExporter().parseAsync(boat.root,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:1536})
 return new Promise(resolve=>{let f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(new Blob([raw]))})
}
window.drop=()=>boat.dispose()
"""
views={
 'approach':[35.3,16.7,-37.1,0,0,-1],
 'departure':[32,13,39,0,0,3],
 'collar':[15.74,.27,4,5.8,.34,8,.46,1],
 'port':[44,3,2,0,0,0],
 'bridge':[17.53,6.7,-31.9,0,0,-14],
 'onboard':[3,.22,-.3,11,-3,-11,.1,1,True],
}
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    path=Path(tmp)/'Nightjar.html'
    path.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    page=b.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)+str(e.stack)))
    page.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
    page.goto(path.as_uri())
    assert not errors,errors
    info=page.evaluate('prepare()')
    print('Checked geometry',info,flush=True)
    for key,view in views.items():
        data=page.evaluate('v=>frame(...v)',view)
        (out/(key+'.jpg')).write_bytes(base64.b64decode(data.split(',')[1]))
    data=page.evaluate('pack()')
    page.evaluate('drop()')
    b.close()
    assert not errors,errors
raw=base64.b64decode(data.split(',')[1])
assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
size,tag=struct.unpack_from('<I4s',raw,12)
assert tag==b'JSON'
doc=json.loads(raw[20:20+size])
assert len(doc['images'])>=2 and all('uri' not in r for r in doc['images'])
tracks=doc['animations'][0]
assert len(tracks['channels'])==info['tracks']
for channel in tracks['channels']:
    sampler=tracks['samplers'][channel['sampler']]
    data=doc['accessors'][sampler['output']]
    view=doc['bufferViews'][data['bufferView']]
    assert data['count']==97
    offset=28+size+view.get('byteOffset',0)+data.get('byteOffset',0)
    n=3 if data['type']=='VEC3' else 4
    values=[struct.unpack_from('<%df'%n,raw,offset+k*view.get('byteStride',n*4)) for k in range(data['count'])]
    assert all(math.isfinite(x) for row in values for x in row)
    if n==4:assert all(abs(1-sum(x*x for x in q))<.00001 for q in values)
    assert max(abs(x-y) for v in values[1:] for x,y in zip(values[0],v))>.0001
(out/'Nightjar_V33.glb').write_bytes(raw)
(out/'report.json').write_text(json.dumps(dict(info,views=views),indent=2)+'\n')
print('Validated',len(raw),'bytes of GLB')
