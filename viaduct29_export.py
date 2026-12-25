"""Export the animated, articulated rail studies from the exact runtime assets.
Use python viaduct29_export.py [output_dir]. Requires npm ci, Python Playwright
and Chromium via CHROME_BIN. All output stays within the indicated directory.
"""
import base64,json,os,struct,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from viaduct29_patch import rails29
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/viaduct29')
out.mkdir(exist_ok=True,parents=True)
modules={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
lens=(root/'lens28.js').read_text().replace('AIR_CODE_28',repr((root/'air28.glsl').read_text()))
line=(root/'viaduct29.js').read_text()
# Make a finite stretch with two trains for each study. Geometry, carriage
# transforms, per-bogie steering and metalwork all use the game functions.
line=line.replace('for(let t of routes){\n   if(Math.hypot','for(let t of routes){\n   if(t.id!==r.study)continue\n   if(Math.hypot')
line=line.replace('for(let j=start;j<=end;j++){','for(let j=0;j<2;j++){')
line=line.replace('if(Math.abs(x-t.x)>735)continue','if(r.study!==t.id)continue')
line=line.replace('for(let k=n-3;k<=n+3;k++)train(t,lane,dir,dir*travel(shift+k*headway),x,z)','train(t,lane,dir,dir*travel(clock-8+dir*2.5),x,z)')
line=line.replace('return {root,step,hit,dispose,get active()', 'return {root,step,hit,dispose,assets,get active()')
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,16/9,.083,2000),pictures13=[]
const V=T.Vector3,clamp=T.MathUtils.clamp
const path='"""+root.as_uri()+"""'
pictures13[96]=new Image()
pictures13[96].src=path+'/visuals21/22.jpg'
"""+lighting+'\n'+lens+'\n'+rails29((root/'landmark28.js').read_text())+'\n'+line+"""
renderer.setSize(1376,774)
let site,line,railScene,origin,center,name,r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:0,mode:'walk',look:new V(),c:cam,sc:scene,hit:0,d:{light:1},city:{skyU:{star:{value:new V(-.68,.25,-.54)},solar:{value:new V(.5,.7,.85)}}}}
const weather28=()=>({exposure:1.074})
r.city.reflect=()=>{}
r.paint=lens28(r)
const ground=new T.Mesh(new T.PlaneGeometry(520,520),new T.MeshStandardMaterial({color:0x313b43,roughness:.198,metalness:.32}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.05
ground.receiveShadow=true
const rim=new T.DirectionalLight(0xa7dfff,3.38),key=new T.DirectionalLight(0xffdfb8,2.92)
rim.position.set(-43,45,-24);key.position.set(22,16,9)
key.castShadow=true;key.shadow.bias=-.00028;key.shadow.normalBias=.035
key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-93,right:93,top:93,bottom:-93,near:1,far:440})
key.shadow.camera.updateProjectionMatrix()
scene.add(rim,key,key.target,new T.HemisphereLight(0xc5e4ff,0x745d45,.92),ground)
scene.background=new T.Color(0x2a4155)
scene.fog=new T.Fog(0x2a4155,100,270)
const wash=new T.PointLight(0xffab53,340,55,1.7),wash2=new T.PointLight(0x72efff,520,72,1.74)
scene.add(wash,wash2)
window.prepare=async i=>{
 await pictures13[96].decode()
 scene.environment=probe17(96);scene.environmentIntensity=.66
 if(site){site.dispose();line.dispose();railScene.removeFromParent()}
 site=landmark28(i)
 name=site.root.name
 const [x,y,z]=({4:[224,25.325,-224],13:[560,46.485,0],10:[-672,24.485,-560]})[i]
 origin=new V(x,0,z);center=y
 r.d.x=x;r.d.z=z;r.study=i;r.time=0
 line=viaduct29(r)
 line.root.position.copy(origin).multiplyScalar(-1)
 railScene=new T.Group();scene.add(railScene)
 railScene.add(line.root,site.root)
 site.root.traverse(o=>{if(o.material?.name==='Wayfinding')o.position.z+=.42})
 site.step(0,0)
 const stats={site:name,batches:0,triangles:0}
 line.root.children.forEach(o=>{
  if(o.count){
   stats.triangles+=o.count*o.geometry.index.count/3
   stats.batches++
  }
 })
 return stats
}
window.shot=(near=false)=>{
 const z=r.study===4?9:3.91
 if(near){
  const i=r.study
  r.time=9.44
  cam.position.set(57,center+9,19)
  r.look.set(27,center+1.87,z)
  scene.fog.near=27;scene.fog.far=180
 }else{
  r.time=7
  cam.position.set(-86,90,115);r.look.set(0,25,0)
  scene.fog.near=152;scene.fog.far=383
 }
 site.step(r.time,0)
 line.step(0)
 cam.lookAt(r.look);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 wash.position.set(-12,center+5,-8);wash2.position.set(14,center+10,17)
 key.position.set(110,109,72);key.target.position.y=23
 r.paint()
 return renderer.domElement.toDataURL('image/jpeg',.96)
}
window.exportSet=async()=>{
 const duration=16,fps=12,times=Array.from({length:duration*fps+1},(_,j)=>j/fps),tracks=[],target=new T.Group()
 target.name=name+' · operating section'
 const groups=[],matrix=new T.Matrix4()
 const station=site.root.clone(true);target.add(station)
 for(const a of line.assets){
  const count=a.meshes[0].count
  for(let j=0;j<count;j++){
   const group=new T.Group()
   group.name=a.name+' '+(j+1);target.add(group)
   for(const o of a.meshes){
    const obj=new T.Mesh(o.geometry,o.material);obj.name=o.material.name;group.add(obj)
   }
   groups.push({group,obj:a.meshes[0],j,anim:a.moving,pos:[],rot:[]})
  }
 }
 for(const t of times){
  r.time=t;line.step()
  for(const g of groups){
   if(t&&!g.anim)continue
   g.obj.getMatrixAt(g.j,matrix)
   matrix.decompose(g.group.position,g.group.quaternion,g.group.scale)
   g.group.position.sub(origin)
   if(!g.anim)continue
   g.pos.push(...g.group.position.toArray());g.rot.push(...g.group.quaternion.toArray())
  }
 }
 for(const g of groups){
  if(!g.anim)continue
  tracks.push(new T.VectorKeyframeTrack(g.group.uuid+'.position',times,g.pos))
  tracks.push(new T.QuaternionKeyframeTrack(g.group.uuid+'.quaternion',times,g.rot))
  g.group.position.fromArray(g.pos);g.group.quaternion.fromArray(g.rot)
 }
 const clip=new T.AnimationClip('Opposing services',duration,tracks)
 const bytes=await new GLTFExporter().parseAsync(target,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:1024})
 return new Promise(resolve=>{const file=new FileReader();file.onload=()=>resolve(file.result);file.readAsDataURL(new Blob([bytes]))})
}
"""
def decode(s):return base64.b64decode(s.split(',')[1])
with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
    page=Path(temp)/'view.html'
    page.write_text('<!doctype html><html lang="en"><meta charset="utf-8"><script type="importmap">'+json.dumps(modules)+'</script><script type="module">'+js+'</script></html>')
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    p=b.new_page();errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:600])))
    p.on('console',lambda e:(errors.append(e.text[:800]),print(e.text[:800])) if e.type=='error' else None)
    p.goto(page.as_uri());p.wait_for_function('typeof window.prepare === "function"')
    stats=[]
    for i in [4,13,10]:
        data=p.evaluate('i=>window.prepare(i)',i);print(data,flush=True)
        filename=data['site'].replace(' ','_')
        for mode in [False,True]:
            (out/(filename+('_detail' if mode else '')+'.jpg')).write_bytes(decode(p.evaluate('m=>window.shot(m)',mode)))
        raw=decode(p.evaluate('window.exportSet()'))
        assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
        size,tag=struct.unpack_from('<I4s',raw,12)
        desc=json.loads(raw[20:20+size])
        assert len(desc['animations'])==1
        assert len(desc['animations'][0]['channels'])==68
        (out/(filename+'.glb')).write_bytes(raw)
        data['file']=filename+'.glb';data['moving_parts']=34
        stats.append(data)
    assert not errors,errors
    b.close()
    (out/'services.json').write_text(json.dumps(stats,indent=2)+'\n')
