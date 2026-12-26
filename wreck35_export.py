"""Bake the same damage solver as the playable version, no game bundle needed.

python3 wreck35_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P wreck35_blend.py --
blender -b /tmp/wreck35/Nightjar_Impact_V35.blend -t 2 --python-exit-code 1 -P wreck35_blend.py -- --check
"""
from pathlib import Path
import json,os,base64,struct,tempfile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=Path(os.getenv("WRECK35_OUT","/tmp/wreck35"))
out.mkdir(parents=True,exist_ok=True)
model="Nightjar_Impact_V35"
imports={"imports":{"three":(root/"node_modules/three/build/three.module.js").as_uri(),
                    "rapier":(root/"node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs").as_uri(),
                    "three/addons/":(root/"node_modules/three/examples/jsm").as_uri()+"/"}}
src="""
import * as T from 'three'
import RP from 'rapier'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
"""+(root/"courier33.js").read_text()+"\n"+(root/"air35.js").read_text()+"\n"+(root/"break35.js").read_text()+"""
const block28=112,seed28=()=>.23
function parcel28(i,j){return {x:i*112,z:j*112,a:i,b:j,w:17,d:17,height:120,id:-1}}
window.run=async()=>{
 await RP.init()
 const ship=upgrade35(courier33()),sc=new T.Scene(),V=T.Vector3
 const r={sc,ferry33:{ship},city:{hit:(x,y,z)=>Math.abs(x)<17.7&&Math.abs(z)<17.7&&y<128}}
 sc.add(ship.root);ship.step(1)
 ship.root.position.set(0,42,41.9)
 const sim=break34(r),velocity=new V(7,-.9,-63)
 const event={point:new V(.12,41.5,17.7),normal:new V(0,0,1),spin:new V(.02,.01,-.02),velocity,speed:63,energy:14000*63*63,fatal:true}
 sim.impact(event)
 const area=sc.getObjectByName('Nightjar / accident site')
 const sparks=area.getObjectByName('Shredded metal / incandescent streaks').geometry
 const deck=area.children.filter(b=>b.isGroup)
 const scene=new T.Scene()
 const records=deck.map((o,i)=>{
  const m=o.clone();m.name='NJ-'+String(i+1).padStart(2,'0')+'  '+o.name.split(' / ').pop()
  m.traverse(t=>{
   if(!t.isMesh)return
   if(!t.material.name)t.material.name=t.material.isMeshBasicMaterial?'Nav strip':'Skin'
  })
  scene.add(m)
  return {o,m,xyz:[],q:[],scale:[]}
 })
 // Bind each moving geometry to a rest clone. The solver writes a local
 // displacement field while Rapier translates and rotates the parent.
 const captures=[22,23,24,26,29,33,40,50,64,78,93,106,119,131,148,164,181]
 const curves=[]
 for(const {m} of records)m.traverse(obj=>{
  if(!obj.isMesh||!obj.geometry.attributes.position)return
  const g=obj.geometry,src=g.attributes.position.array
  obj.geometry=g.clone()
  curves.push({obj,src,rest:src.slice(),keys:[],peak:0})
 })
 const index=records.length
 if(index!==27)throw Error('wrong hull count '+index)
 for(const n of ['Safety glass','Loose trim']){
  const pool=area.getObjectByName(n)
  const material=new T.MeshStandardMaterial({color:n==='Safety glass'?0x95e7fe:0xc37c3e,metalness:.62,roughness:.26})
  material.name=n
  for(let i=0;i<pool.count;i++){
   const m=new T.Mesh(pool.geometry,material)
   m.name=n+' '+String(i+1).padStart(2,'0');scene.add(m)
   records.push({m,pool,i,xyz:[],q:[],scale:[]})
  }
 }
 const fps=30,contact=22,end=181
 const times=[],frames=[],mat=new T.Matrix4()
 for(let j=1;j<=end;j++){
  const dt=(j-contact)/fps
  if(dt>0)sim.step(1/fps)
  if(captures.includes(j))for(const q of curves){
   const xyz=new Float32Array(q.src.length)
   for(let i=0;i<xyz.length;i++){
    xyz[i]=q.src[i]-q.rest[i]
    q.peak=Math.max(q.peak,Math.abs(xyz[i]))
   }
   q.keys.push(xyz)
  }
  times.push((j-1)/fps)
  for(const rec of records){
   const {m,o,pool,i}=rec
   if(o){
    m.position.copy(o.position)
    if(dt<0)m.position.addScaledVector(velocity,dt)
    m.quaternion.copy(o.quaternion)
   }else{
    pool.getMatrixAt(i,mat);mat.decompose(m.position,m.quaternion,m.scale)
    if(dt<0)m.scale.setScalar(.000001)
    rec.scale.push(...m.scale.toArray())
   }
   if(!m.position.toArray().every(Number.isFinite))throw Error('invalid pose')
   const q=m.quaternion,prev=rec.q
   const len=prev.length
   let sign=len&&q.x*prev[len-4]+q.y*prev[len-3]+q.z*prev[len-2]+q.w*prev[len-1]<0?-1:1
   rec.q.push(sign*q.x,sign*q.y,sign*q.z,sign*q.w)
   rec.xyz.push(...m.position.toArray())
  }
  const streaks=[]
  if(dt>=0)for(let k=0;k<sparks.instanceCount;k+=3){
   const A=sparks.attributes.loc34,B=sparks.attributes.attr34
   if(B.getW(k)>.22)streaks.push([A.getX(k),A.getY(k),A.getZ(k),B.getX(k),B.getY(k),B.getZ(k),A.getW(k)])
  }
  const focus=sim.focus.clone().addScaledVector(velocity,Math.min(0,dt))
  frames.push({focus:focus.toArray(),streaks,contacts:sim.stats.contacts})
 }
 const tracks=[]
 for(const rec of records){
  const {m,xyz,q,scale}=rec
  tracks.push(new T.VectorKeyframeTrack(m.uuid+'.position',times,xyz),
   new T.QuaternionKeyframeTrack(m.uuid+'.quaternion',times,q))
  if(scale.length)tracks.push(new T.VectorKeyframeTrack(m.uuid+'.scale',times,scale))
 }
 // Store local deformations as morph targets, independent of rigid transforms.
 const weights=[],keytimes=[0,...captures.map(n=>(n-1)/fps)]
 for(let i=-1;i<captures.length;i++)for(let j=1;j<captures.length;j++)weights.push(+(i===j))
 let morphs=0,peak=0
 for(const {obj,keys,peak:offset} of curves){
  if(offset<.002)continue
  obj.name='Zone35_'+String(morphs++).padStart(3,'0')
  const g=obj.geometry
  g.morphTargetsRelative=true
  g.morphAttributes.position=keys.slice(1).map((p,j)=>{
   const a=new T.BufferAttribute(p,3);a.name='Frame '+captures[j+1];return a
  })
  obj.updateMorphTargets()
  tracks.push(new T.NumberKeyframeTrack(obj.uuid+'.morphTargetInfluences',keytimes,weights))
  peak=Math.max(peak,offset)
 }
 if(morphs<1||peak<.08)throw Error('No soft deformation')
 const clip=new T.AnimationClip('Nightjar Impact 35',6,tracks)
 const raw=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[clip],maxTextureSize:1536})
 const url=await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(new Blob([raw]))})
 const samples=records.slice(0,index).map(a=>({name:a.m.name,keys:[1,22,39,66,120,181].map(f=>[f,a.xyz.slice((f-1)*3,f*3),a.q.slice((f-1)*4,f*4)])}))
 const info={stats:sim.stats,fps,end,contact,samples,frames,peak,morphs,captures,tracks:tracks.length}
 sim.dispose();ship.dispose()
 window.output35=url.split(',')[1];return {length:output35.length,info}
}
"""
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
    file=Path(folder)/"wreck.html"
    file.write_text('<script type=importmap>'+json.dumps(imports)+'</script><script type=module>'+src+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),
        args=["--no-sandbox","--disable-dev-shm-usage","--allow-file-access-from-files"])
    p=b.new_page()
    p.on('pageerror',lambda e:print(e.stack))
    p.goto(file.as_uri())
    p.wait_for_function("typeof window.run==='function'")
    data=p.evaluate("run()")
    length=data['length']
    step=4*1024**2
    raw=b''.join(base64.b64decode(p.evaluate('window.output35.slice('+str(i)+','+str(i+step)+')')) for i in range(0,length,step))
    b.close()
assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
n=struct.unpack_from('<I',raw,12)[0]
glb=json.loads(raw[20:20+n])
info=data["info"]
assert len(glb["animations"][0]["channels"])==info["tracks"]==246+info["morphs"]
assert sum(c["target"]["path"]=="weights" for c in glb["animations"][0]["channels"])==info["morphs"]
assert len(info['samples'])==27 and info['stats']['contacts']>0
assert len(glb['images'])>=2 and all('uri' not in a for a in glb["images"])
(out/(model+'.glb')).write_bytes(raw)
(out/'impact35.json').write_text(json.dumps(info,separators=(',',':')))
print("GLB checked",len(raw),"bytes",info['stats'],"animation channels",info["tracks"])
