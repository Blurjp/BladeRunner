"""Build GLBs from the same meshes as the game, then round-trip and photograph each."""
import base64, json, os, sys, tempfile, hashlib, struct
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/air28')
out.mkdir(exist_ok=True,parents=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
""" + (root/'airframe28.js').read_text()+"""
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1200,720)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.14
function count(root){
 let draws=0,tris=0
 root.traverse(o=>{
  if(o.isMesh){
   for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('nonfinite vertex')
   draws++
   tris+=o.geometry.index.count/3
  }
 })
 return {draws,tris}
}
window.run=async(i)=>{
 const o=airframe28(i)
 const dims=[o.length,o.width,o.height]
 const before=count(o.root)
 const tracks=[]
 for(let g of o.root.children[0].children){
  if(!g.userData.axis)continue
  g.name=T.PropertyBinding.sanitizeNodeName(g.name)
  const axis=new T.Vector3();axis[g.userData.axis]=1
  const turns=Math.round((g.userData.rate*.5+g.userData.idle)*2/Math.PI)||1
  const time=[],q=[]
  for(let j=0;j<=96;j++){
   time.push(j/24)
   q.push(...new T.Quaternion().setFromAxisAngle(axis,Math.PI*2*turns*j/96).toArray())
  }
  tracks.push(new T.QuaternionKeyframeTrack(g.name+'.quaternion',time,q))
 }
 const take=new T.AnimationClip('In service',4,tracks)
 o.root.traverse(m=>{if(m.material)for(let p of ['r','g','b'])m.material.color[p]=T.MathUtils.clamp(m.material.color[p],0,1)})
 const raw=await new GLTFExporter().parseAsync(o.root,{binary:true,animations:[take]})
 const glb=await new GLTFLoader().parseAsync(raw,'')
 const g=glb.scene,after=count(g)
 if(after.draws!==before.draws||after.tris!==before.tris||!tracks.length||glb.animations[0]?.tracks.length!==tracks.length)throw Error('round trip mismatch')
 const bounds=new T.Box3().setFromObject(g,true),size=bounds.getSize(new T.Vector3())
 if(Math.abs(size.x-o.width)+Math.abs(size.y-o.height)+Math.abs(size.z-o.length)>.001)throw Error('bounds mismatch')
 const mixer=new T.AnimationMixer(g)
 mixer.clipAction(glb.animations[0]).play()
 mixer.setTime(.61)
 const scene=new T.Scene()
 scene.background=new T.Color(0x142332)
 scene.fog=new T.FogExp2(0x0c2335,.006)
 scene.add(new T.HemisphereLight(0xdcf4ff,0x68738b,1.57),g)
 const c=bounds.getCenter(new T.Vector3())
 const sun=new T.DirectionalLight(0xffe4ba,3.78)
 sun.position.set(10,16,-8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.3,far:52})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.03
 scene.add(sun)
 const rim=new T.DirectionalLight(0x65ceff,4.8)
 rim.position.set(-8,6,12);scene.add(rim)
 const fill=new T.DirectionalLight(0x7b97ea,1.1)
 fill.position.set(8,1,8);scene.add(fill)
 const bar=new T.PointLight(0xff7b37,36,18)
 bar.position.set(4,1.6,-6);scene.add(bar)
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x182531,metalness:.31,roughness:.67}))
 floor.rotation.x=-Math.PI/2;floor.position.y=bounds.min.y-.008;floor.receiveShadow=true;scene.add(floor)
 const camera=new T.PerspectiveCamera(30,5/3,.1,160)
 function shoot(x,y,z){
  const dir=new T.Vector3(x,y,z).normalize()
  let d=Math.max(o.length,o.width)*1.5
  for(let k=0;k<3;k++){
   camera.position.copy(c).addScaledVector(dir,d);camera.lookAt(c);camera.updateMatrixWorld()
   const b=new T.Box3()
   g.traverse(o=>{if(o.isMesh){
    const p=o.geometry.attributes.position,a=new T.Vector3()
    for(let j=0;j<p.count;j++)b.expandByPoint(a.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld).project(camera))
   }})
   d*=Math.max(-b.min.x,-b.min.y,b.max.x,b.max.y)/.88
  }
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL('image/jpeg',.95)
 }
 g.updateMatrixWorld(true)
 const front=shoot(1,[.62,.32,.222,.52,.41,.204,.25,.392,.432][i],-.675),rear=shoot(-1,.49,.753)
 const bytes=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([raw]))})
 scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 sun.shadow.dispose();o.dispose()
 return {name:o.root.name,dimensions_m_LWH:dims.map(n=>Math.round(n*100)/100),...after,tracks:tracks.length,front,rear,bytes}
}
"""
errors=[]
results=[]
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    page=Path(tmp)/'fleet.html'
    page.write_text('<meta charset="utf-8"><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
    p=b.new_page()
    p.on('pageerror',lambda e:errors.append(e.stack[:600]))
    p.on('console',lambda e:errors.append(e.text[:600]) if e.type=='error' else None)
    p.goto(page.as_uri())
    assert not errors,errors
    for i in range(9):
        result=p.evaluate('run('+str(i)+')')
        assert not errors,errors
        assert result["draws"]<=22
        for k,end in [('front','.jpg'),('rear','-rear.jpg'),('bytes','.glb')]:
            raw=base64.b64decode(result.pop(k).split(',')[1])
            file=out/(f'{i:02}'+end)
            file.write_bytes(raw)
        doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
        assert len(doc['images'])>=3 and all('bufferView' in t for t in doc['images'])
        assert len(doc['animations'])==1 and len(doc['animations'][0]['channels'])==result['tracks']
        result.update(file=file.name,images=len(doc['images']),sha256=hashlib.sha256(raw).hexdigest())
        results.append(result)
        print(result,flush=True)
    b.close()
(out/'fleet.json').write_text(json.dumps(results,indent=2)+'\n')
