"""Export and inspect all eighteen flight exteriors from the live Three.js models.
CHROME_BIN=/tmp/chromium python landmark28_export.py /tmp/land28
"""
import base64, json, math, os, struct, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/land28')
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
optics=(root/'flat23.js').read_text().split('function optics23')[1].split('function enter23')[0]
optics=optics.replace("vec3(.046,.025,.016)","vec3(.002,.002,.001)").replace("v*11.","v*5.")
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,.8,.2,640),pictures13=[]
const path='"""+root.as_uri()+"""'
pictures13[96]=new Image()
pictures13[96].src=path+'/visuals21/18.jpg'
"""+lighting+'function optics23'+optics+'\n'+(root/'landmark28.js').read_text()+"""
renderer.setSize(768,960)
let site,r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:1,mode:'walk',look:new T.Vector3(),c:cam,sc:scene}
r.paint=optics23(r)
const ground=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshStandardMaterial({color:0x445766,roughness:.215,metalness:.24}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.05
ground.receiveShadow=true
const rim=new T.DirectionalLight(0x4db6ff,3.68),key=new T.DirectionalLight(0xffdbb8,1.86)
rim.position.set(-43,45,-24);key.position.set(22,16,9)
key.castShadow=true;key.shadow.bias=-.00029;key.shadow.normalBias=.044
key.shadow.mapSize.set(1536,1536)
Object.assign(key.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:1,far:440})
key.shadow.camera.updateProjectionMatrix()
scene.add(rim,key,key.target,new T.HemisphereLight(0xc5e4ff,0x745d45,.88),ground)
scene.background=new T.Color(0x334f63)
scene.fog=new T.Fog(0x334f63,95,298)
const wash=new T.PointLight(0xffac4b,340,55,1.7),wash2=new T.PointLight(0x55dcff,520,72,1.74)
scene.add(wash,wash2)
const sheet=document.createElement('canvas');sheet.width=6*504+32;sheet.height=3*673+124
const ctx=sheet.getContext('2d')
ctx.fillStyle='#081016';ctx.fillRect(0,0,sheet.width,sheet.height)
ctx.fillStyle='#e9f4f6';ctx.font='bold 33px sans-serif';ctx.fillText('FLIGHT DISTRICT     /     NIGHT ARCHITECTURE',32,64)
ctx.fillStyle='#e8b272';ctx.font='bold 21px monospace';ctx.textAlign='right';ctx.fillText('18 EXTERIORS    •    RUNTIME MESHES    /    V28',sheet.width-34,64)
ctx.textAlign='left'
window.prepare=async i=>{
 await pictures13[96].decode()
 scene.environment=probe17(96);scene.environmentIntensity=.67
 if(site)site.dispose()
 site=landmark28(i)
 scene.add(site.root)
 const h=site.height,name=site.root.name
 const info={id:i+1,name,height:h,calls:0,triangles:0}
 site.root.traverse(o=>{
  if(!o.isMesh)return
  info.calls++;info.triangles+=o.geometry.index.count/3
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('Non-finite vertices')
 })
 for(const t of [0,2,7,15,23]){
  site.step(t,t/3)
  const b=new T.Box3().setFromObject(site.root,true)
  if(b.min.y<-.001||Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z)>31)throw Error('Outside airspace')
  const gap=site.root.children.filter(o=>o.name.endsWith('door')).reduce((n,o)=>n+Math.abs(o.position.x),0)
  if(t>3&&gap<7)throw Error('Doors blocked')
 }
 site.step(2,.8)
 const lamps=new Set();site.root.traverse(o=>{if(o.material?.isMeshBasicMaterial)lamps.add(o.material)})
 for(const m of lamps)m.color.multiplyScalar(1.52)
 const a=[.67,-.55,.62,.45,.76,-.55,.61,-.31,.74,.38,.56,-.61,.57,.89,.43,.65,.58,.93][i]
 const d=Math.max(133,h*1.5+29)
 cam.position.set(Math.sin(a)*d,d*.392+h*.53,Math.cos(a)*d)
 r.look.set(0,h*.47,0)
 cam.lookAt(r.look);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 scene.fog.near=d*.88;scene.fog.far=d+123
 wash.position.set(-14,h*.31,21.87);wash2.position.set(18,h*.75,21.37)
 key.position.set(110,h*.55+73,42);key.target.position.y=h*.5
 r.paint()
 const x=i%6*504+32,y=Math.floor(i/6)*673+104
 ctx.drawImage(renderer.domElement,x,y,484,605)
 ctx.fillStyle='#e7b16d';ctx.font='bold 19px monospace';ctx.fillText(String(i+1).padStart(2,'0'),x,y+639)
 ctx.fillStyle='#dfe9ee';ctx.font='bold 21px sans-serif';ctx.fillText(name,x+46,y+639)
 ctx.fillStyle='#91abba';ctx.font='16px monospace';ctx.textAlign='right';ctx.fillText(Math.ceil(h)+' m',x+476,y+639);ctx.textAlign='left'
 for(const m of lamps)m.color.multiplyScalar(1/1.52)
 return info
}
window.frame=()=>renderer.domElement.toDataURL('image/jpeg',.96)
window.gallery=()=>sheet.toDataURL('image/jpeg',.97)
window.exportSet=async()=>{
 const times=Array.from({length:97},(_,k)=>k/24)
 const tracks=site.root.children.filter(o=>o.isGroup).map(o=>{
  const values=[],linear=o.name.endsWith('door')
  for(const t of times){
   site.step(t,Math.sin(Math.PI*t/4)**2)
   values.push(...(linear?o.position:o.quaternion).toArray())
  }
  return linear?new T.VectorKeyframeTrack(o.uuid+'.position',times,values):new T.QuaternionKeyframeTrack(o.uuid+'.quaternion',times,values)
 })
 const clip=new T.AnimationClip('Arrival',4,tracks)
 site.step(0)
 site.root.traverse(o=>{if(o.material?.name==="Beacons")o.material.color.setScalar(1)})
 const bytes=await new GLTFExporter().parseAsync(site.root,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:1024})
 return new Promise(resolve=>{const file=new FileReader();file.onload=()=>resolve(file.result);file.readAsDataURL(new Blob([bytes]))})
}
"""

def verify(raw):
    assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
    size,tag=struct.unpack_from('<I4s',raw,12)
    assert tag==b'JSON'
    doc=json.loads(raw[20:20+size])
    assert len(doc['images'])==3 and all('uri' not in m for m in doc['images'])
    channels=doc['animations'][0]['channels']
    assert sum(c['target']['path']=='translation' for c in channels)==2
    for sampler in doc['animations'][0]['samplers']:
        data=doc['accessors'][sampler['output']]
        view=doc['bufferViews'][data['bufferView']]
        assert data['count']==97
        offset=28+size+view.get('byteOffset',0)+data.get('byteOffset',0)
        n=3 if data['type']=='VEC3' else 4
        values=[struct.unpack_from('<%df'%n,raw,offset+k*view.get('byteStride',n*4)) for k in range(data['count'])]
        assert all(math.isfinite(x) for v in values for x in v)
        if n==4:assert all(abs(1-sum(x*x for x in q))<.00001 for q in values)
        assert max(abs(x-y) for v in values[1:] for x,y in zip(values[0],v))>.0001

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
    def read(fn):
        return base64.b64decode(page.evaluate(fn+'()').split(',')[1])
    catalog=[]
    for i in range(18):
        info=page.evaluate('prepare',i)
        print(info,flush=True)
        assert 8000<=info['triangles']<=20000 and info['calls']<=12
        stem='Landmark_%02d'%(i+1)
        (out/(stem+'.jpg')).write_bytes(read('frame'))
        raw=read('exportSet')
        verify(raw)
        (out/(stem+'.glb')).write_bytes(raw)
        catalog.append(info)
        assert not errors,errors
    (out/'Landmarks_V28.jpg').write_bytes(read('gallery'))
    (out/'Landmarks_V28.json').write_text(json.dumps(catalog,indent=2))
    browser.close()
