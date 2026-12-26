"""Test all refits with WebGL and export three animated vehicles.
Build game sources first, then run python3 aviator32_export.py.
Set CHROME_BIN if Chromium is not at /tmp/chromium.
"""
from pathlib import Path
import base64, json, os, tempfile, zipfile
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parent
out=Path(os.getenv('AVIATOR_OUT','/tmp/aviator32'))
out.mkdir(exist_ok=True,parents=True)
imports={'imports':{'three':(base/'node_modules/three/build/three.module.js').as_uri(),
                    'three/examples/':(base/'node_modules/three/examples').as_uri()+'/'}}
flight=(base/'flight28.js').read_text()
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
let s2,hangar=[]
const parse=async u=>(await new GLTFLoader().parseAsync(Uint8Array.from(atob(u),x=>x.charCodeAt(0)).buffer,'')).scene
s2=await parse('"""+json.loads((base/'equipment14.json').read_text())[0]+"""')
hangar[4]=await parse('"""+json.loads((base/'hangar.json').read_text())[4]+"""')
"""+'\n'.join((base/n).read_text() for n in ['airframe28.js','fleet24.js','craft19.js','aviator32.js'])+"""
"""+flight[flight.index('function frameModel28'):flight.index('function equip28')]+"""
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(960,540);renderer.toneMapping=T.ACESFilmicToneMapping
const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.083,180)
sc.background=new T.Color(0x263944)
sc.add(new T.HemisphereLight(0xffedda,0x82abbf,2.04))
for(const [col,str,x,y,z] of [[0xffcd98,3.7,2,6,-1],[0x67d5ff,3.8,-4,3,4],[0xff713c,1.45,3,0,5]]){
 const sun=new T.DirectionalLight(col,str)
 sun.position.set(x,y,z);sc.add(sun)
}
function count(root){
 let tris=0,draws=0
 root.traverseVisible(m=>{
  if(!m.isMesh)return
  draws++
  const g=m.geometry
  tris+=(g.index?.count||g.attributes.position.count)/3
  for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Malformed '+m.name)
 })
 return {draws,tris}
}
function shot(obj,view){
 const box=new T.Box3().setFromObject(obj,true),size=box.getSize(new V()),c=box.getCenter(new V())
 cam.fov=34;cam.updateProjectionMatrix()
 cam.position.set(view>0?-.82:1,.56,1.12*view).normalize().multiplyScalar(size.length()*1.31).add(c)
 cam.lookAt(c);renderer.render(sc,cam)
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
window.testCraft=async(i,deliver)=>{
 const raw=frameModel28(i),before=count(raw.root),q=aviator32(i,raw),root=q.root
 sc.add(root);q.step(0,0)
 const after=count(root)
 if(after.draws===before.draws||after.draws>before.draws+12||after.tris-before.tris>16000)throw Error('Batch limits '+i+' '+JSON.stringify([before,after]))
 for(let k=0;k<26;k++)q.step(k/24,.78)
 const rear=shot(root,1),front=shot(root,-1)
 cam.fov=78;cam.updateProjectionMatrix();cam.position.set(0,1,-.6);cam.lookAt(0,1,-100)
 root.visible=false
 q.cockpit32(cam,true,1)
 if(!sc.getObjectByName('Forward flight station'))throw Error('Cockpit missing')
 cam.updateMatrixWorld(true);renderer.render(sc,cam)
 const pit=i===0?renderer.domElement.toDataURL('image/jpeg',.95):''
 q.cockpit32(cam,false)
 if(sc.getObjectByName('Forward flight station')||cam.layers.isEnabled(26))throw Error('Station left behind')
 root.visible=true
 let result={before,after,front,rear,pit}
 if(deliver){
  // Sprites and shader billboards are transient game effects. Export the
  // mechanical assembly with sampled motion of fans, brakes and trunnions.
  const hide=[],anim=[]
  let n=0
  root.name=['Nightglass','Hail',null,null,null,null,null,null,null,'Petrel_29'][i]
  root.traverse(a=>{
   if(a.isSprite||a.userData.effect32||a.material?.blending===T.AdditiveBlending)hide.push(a)
   if(a.userData.axis||a.name.startsWith('Split brake')||a.name.startsWith('Vector turbine')||a.name==='Compressor'){
    a.name=T.PropertyBinding.sanitizeNodeName(a.name)+'_'+(++n)
    anim.push([a,[]])
   }
   if(a.isMesh&&a.material.color){
    const m=a.material
    for(const k of ['r','g','b'])m.color[k]=Math.min(1,m.color[k])
   }
  })
  hide.forEach(x=>x.visible=false)
  const times=[]
  for(let k=0;k<=96;k++){
   const t=k/24
   times.push(t)
   q.step(2+t,.49-.43*Math.cos(t*Math.PI/2))
   for(const [o,values] of anim)values.push(...o.quaternion.toArray())
  }
  const clip=new T.AnimationClip('Departure',4,anim.map(([o,values])=>new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,values)))
  const shape=count(root)
  const raw=await new GLTFExporter().parseAsync(root,{binary:true,animations:[clip],onlyVisible:true})
  const check=await new GLTFLoader().parseAsync(raw,'')
  if(count(check.scene).tris!==shape.tris||check.animations[0].tracks.length!==anim.length)throw Error('GLB mismatch')
  const mixer=new T.AnimationMixer(check.scene);mixer.clipAction(check.animations[0]).play()
  mixer.setTime(1.5)
  sc.remove(root);sc.add(check.scene)
  result.glbShot=shot(check.scene,1)
  sc.remove(check.scene)
  result.bytes=await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.readAsDataURL(new Blob([raw]))})
  result.name=root.name;result.tris=shape.tris;result.tracks=anim.length
 }
 q.dispose()
 if(root.parent||sc.getObjectByName('South Port retrofit'))throw Error('Aircraft retained')
 return result
}
"""
results=[]
errors=[]
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    page=Path(td)/'validation.html'
    page.write_text('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--in-process-gpu'])
    p=browser.new_page()
    p.on('pageerror',lambda e:errors.append(e.stack[:1250]))
    p.on('console',lambda e:errors.append(e.text[:1700]) if e.type=='error' else None)
    p.goto(page.as_uri())
    assert not errors,errors
    p.wait_for_function("!!window.testCraft")
    for i in range(15):
        deliver=i in (0,1,9)
        a=p.evaluate('([i,save])=>testCraft(i,save)',[i,deliver])
        assert not errors,errors[:1]
        for key in ('front','rear','pit','glbShot'):
            pic=a.pop(key,None)
            if pic:(out/f'{i:02}-{key}.jpg').write_bytes(base64.b64decode(pic.split(',')[1]))
        if deliver:
            (out/(a['name']+'.glb')).write_bytes(base64.b64decode(a.pop('bytes').split(',')[1]))
            results.append(a)
        print(i,a,flush=True)
    browser.close()
(out/'index.json').write_text(json.dumps(results,indent=2)+'\n')
with zipfile.ZipFile(out/'Flight_Deck_GLB_V32.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
    for model in results:
        name=model['name']+'.glb'
        z.write(out/name,name)
    z.write(out/'index.json','index.json')
print('PASS, fifteen aircraft and three animated GLB round trips')
