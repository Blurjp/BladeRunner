"""Export animated GLBs, load the result and render inspection frames from each prop."""
from pathlib import Path
import base64, json, os, struct, sys, tempfile
from playwright.sync_api import sync_playwright

project=Path(__file__).resolve().parent
tokens=bool(os.getenv('TOKENS24'))
kind='token24' if tokens else 'prop24'
output=Path(sys.argv[1] if len(sys.argv)>1 else ('/tmp/tokens24' if tokens else '/tmp/relics24')).resolve()
output.mkdir(parents=True,exist_ok=True)
three=project/'node_modules/three'
imports={'imports':{'three':(three/'build/three.module.js').as_uri(),'three/addons/':(three/'examples/jsm').as_uri()+'/'}}
script="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
"""+(project/'relics24.js').read_text()+((project/'tokens24.js').read_text() if tokens else '')+"""
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(640,480)
render.toneMapping=T.ACESFilmicToneMapping
render.toneMappingExposure=1.2
const sc=new T.Scene(),cam=new T.PerspectiveCamera(41,640/480,.004,6)
sc.background=new T.Color(0x0a171f)
sc.add(new T.HemisphereLight(0xfff2e7,0x70635c,1.46))
for(const [x,y,z,c,strength] of [[-.6,.7,.43,0xffd19a,2.65],[.15,.41,-.6,0x68e9ff,4.8],[.35,.23,.68,0x8fbfff,1.16]]){
 const l=new T.DirectionalLight(c,strength)
 l.position.set(x,y,z);sc.add(l)
}
const allowed=(ok,m)=>{if(!ok)throw Error(m)}
const smooth=x=>Math.min(1,Math.max(x,0))**2*(3-2*Math.min(1,Math.max(x,0)))
const sampled=t=>smooth(t/2.2)*smooth((6-t)/2.2)
function makeClip(r){
 const keyed=[]
 r.root.traverse(g=>{if(g.isGroup&&g!==r.root)keyed.push({g,v:[],q:[],s:[]})})
 const times=[]
 for(let n=0;n<=180;n++){
  const t=n/30;times.push(t);r.step(t,sampled(t))
  for(const {g,v,q,s} of keyed){
   v.push(...g.position.toArray());q.push(...g.quaternion.toArray());s.push(...g.scale.toArray())
  }
 }
 const tracks=[]
 for(const {g,v,q,s} of keyed){
  for(const [values,path,type,width] of [[v,'position',T.VectorKeyframeTrack,3],[q,'quaternion',T.QuaternionKeyframeTrack,4],[s,'scale',T.VectorKeyframeTrack,3]]){
   if(values.some((x,n)=>Math.abs(x-values[n%width])>1e-6)){
    tracks.push(new type(g.uuid+'.'+path,times,values))
   }
  }
 }
 allowed(tracks.length>0,'Missing motion')
 return new T.AnimationClip('Inspect',6,tracks)
}
const encode=async data=>new Promise(resolve=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.readAsDataURL(new Blob([data]))
})
const seen=[]
window.build=async i=>{
 const r=relics24(i),s=stand24(i)
 const bounds=new T.Box3(),size=new T.Vector3()
 let triangles=0,draws=0
 r.root.traverse(o=>{
  if(!o.isMesh)return
  draws++;triangles+=o.geometry.index.count/3
  for(const k of Object.keys(o.geometry.attributes))allowed(o.geometry.attributes[k].array.every(Number.isFinite),'Invalid vertex')
 })
 for(let n=0;n<=36;n++){
  r.step(n/12,n/36);bounds.setFromObject(r.root,true)
  allowed(bounds.min.y>=-.003,'Bad foot '+i)
  allowed(bounds.max.y<=.464&&Math.max(...bounds.getSize(size).toArray())<.464,'Bad dimensions '+i)
 }
 const plate=new T.Box3().setFromObject(s.root,true)
 allowed(Math.abs(plate.max.y-.88)<.0002,'Tabletop')
 s.dispose()
 const clip=makeClip(r)
 r.step(3,1)
 const glb=await new GLTFExporter().parseAsync(r.root,{binary:true,animations:[clip],maxTextureSize:1024})
 const loaded=await new GLTFLoader().parseAsync(glb,'')
 allowed(loaded.animations.length===1,'Missing clip')
 const mix=new T.AnimationMixer(loaded.scene)
 mix.clipAction(loaded.animations[0]).play()
 const target=new T.Vector3(0,r.height*.465,0)
 cam.position.set(.292,r.height*.465+.217,.801);cam.lookAt(target)
 sc.add(loaded.scene)
 const frames=[]
 for(const t of [0,3]){
  mix.setTime(t);render.render(sc,cam)
  frames.push(render.domElement.toDataURL('image/jpeg',.95).split(',')[1])
  r.step(t,sampled(t))
  const one=new T.Box3().setFromObject(r.root,true),two=new T.Box3().setFromObject(loaded.scene,true)
  allowed(one.min.distanceTo(two.min)+one.max.distanceTo(two.max)<.003,'Reload mismatch '+i)
 }
 sc.remove(loaded.scene)
 mix.stopAllAction();mix.uncacheRoot(loaded.scene)
 loaded.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 r.dispose()
 const count=render.info.memory
 seen.push([count.geometries,count.textures])
 allowed(count.geometries<2&&count.textures<2,'Leak '+JSON.stringify(seen))
 return {glb:await encode(glb),frames,summary:{name:r.root.name,triangles,draws,tracks:clip.tracks.length}}
}
"""
if tokens:
    script=script.replace('const r=relics24(i)','const r=token24(i)')
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
    test=Path(folder)/'app.html'
    test.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+script+'</script>')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--in-process-gpu','--disable-dev-shm-usage'])
    page=browser.new_page()
    page.on('pageerror',lambda e:print(e.stack[:300]))
    page.on('console',lambda e:print(e.text[:200]) if e.type in ('error','warning') else None)
    page.goto(test.as_uri())
    for i in map(int,os.environ.get('RELICS', ' '.join(map(str,range(12)))).split()):
        result=page.evaluate('(i)=>build(i)',i)
        glb=base64.b64decode(result['glb'])
        doc=json.loads(glb[20:20+struct.unpack_from('<I',glb,12)[0]])
        assert len(doc['meshes'])>1 and len(doc['animations'])==1
        assert doc['animations'][0]['name']=='Inspect'
        (output/f'{i:02d}.glb').write_bytes(glb)
        for j,f in enumerate(result['frames']):
            (output.parent/f'{kind}_{j}_{i:02d}.jpg').write_bytes(base64.b64decode(f))
        print(i,len(glb),result['summary'],flush=True)
    browser.close()
