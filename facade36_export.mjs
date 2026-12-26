// node facade36_export.mjs
// Bake The Orison's exterior, broken wall and the game's fixed-step debris
// into a standalone GLB. The glTF origin is on the hotel's foundation.
// Run Blender's facade36_blend.py next for the camera, light rig and checks.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const output=resolve(process.env.FACADE36_OUT||'/tmp/facade36')
mkdirSync(output,{recursive:true})
const stem=output+'/Orison_Facade_V36'
const read=s=>readFileSync(new URL(s,import.meta.url),'utf8')
const src=read('facade36.js')
const expose='return {hit,fit,stats,step,settle,records}'
assert.ok(src.includes(expose))
const {landmark28,site28,facade36}=Function('T','two24',[
 read('city28.js').split('function weather28')[0],read('landmark28.js'),
 src.replace(expose,'return {hit,step,stats,bits}'),
 'return {landmark28,site28,facade36}'].join('\n')
)(T,String)
const V=T.Vector3
const hotel=landmark28(1),lot=site28(1),scene=new T.Scene()
const origin=new V(lot.x,0,lot.z)
const r={d:{},sc:new T.Scene(),own:o=>o,city:{display:new Map([[1,hotel]]),hit(x,y,z,rx,rz,h){
 return hotel.bounds.some(([dx,dz,w,d,hi,lo])=>
  Math.abs(x-lot.x-dx)<rx+w&&Math.abs(z-lot.z-dz)<rz+d&&y<hi&&y+h>lo)
}}}
const f=facade36(r),event={point:new V(-205.65,27,112),normal:new V(1,0,0),velocity:new V(-61,0,0),speed:61,energy:46e6}
const hit=f.hit(event)
assert.ok(hit&&!hit.deck)
const center=new V(hit.x,hit.y,hit.z).sub(origin),R=hit.radius
const tracks=[],contact=22,last=181,fps=30,dt=1/fps
const stamp=(frame)=>(frame-1)*dt
function show(mesh,post){
 const a=post?1e-6:1,b=post?1:1e-6
 tracks.push(new T.VectorKeyframeTrack(mesh.uuid+'.scale',[0,stamp(contact-1),stamp(contact),stamp(last)],
 [a,a,a,a,a,a,b,b,b,b,b,b],T.InterpolateDiscrete))
}
const shell=new T.Group(),door=new T.Group(),wreck=new T.Group()
shell.name='Orison tower';door.name='East facade / before impact';wreck.name='Exposed structure'
scene.add(shell,door,wreck)
door.position.copy(center);wreck.position.copy(center)
show(door,false);show(wreck,true)
const material=(m,emissive=false)=>{
 const x=new T.MeshStandardMaterial({vertexColors:true,metalness:m.metalness??.31,roughness:m.roughness??.4})
 x.name='Orison '+(m.name||'Iron')
 if(emissive){x.emissive.set(0xff7844);x.emissiveIntensity=1.3}
 return x
}
function bucket(){
 const pos=[],nor=[],rgb=[]
 return {
  tri(a,b,c,shift=false,gain=1){
   for(const v of [a,b,c]){
    pos.push(v[0]-(shift?center.x:0),v[1]-(shift?center.y:0),v[2]-(shift?center.z:0))
    nor.push(...v.slice(3,6));rgb.push(...v.slice(6,9).map(x=>x*gain))
   }
  },
  add(group,name,mat){
   if(!pos.length)return
   const g=new T.BufferGeometry()
   for(const [id,ch] of [['position',pos],['normal',nor],['color',rgb]]){
    assert.ok(ch.every(Number.isFinite))
    g.setAttribute(id,new T.Float32BufferAttribute(ch,3))
   }
   const m=new T.Mesh(g,mat)
   m.name=name
   group.add(m)
  }
 }
}
function vertices(g,index,m,col){
 const a=g.attributes,p=new V().fromBufferAttribute(a.position,index).applyMatrix4(m)
 const n=new V().fromBufferAttribute(a.normal,index).applyNormalMatrix(new T.Matrix3().getNormalMatrix(m))
 const c=col||new T.Color().fromBufferAttribute(a.color,index)
 return [...p.toArray(),...n.toArray(),...c.toArray()]
}
function triangles(g,m,col,fn){
 const v=Array.from({length:g.attributes.position.count},(_,i)=>vertices(g,i,m,col))
 const q=g.index?g.index.array:Array.from({length:v.length},(_,i)=>i)
 for(let i=0;i<q.length;i+=3)fn(v[q[i]],v[q[i+1]],v[q[i+2]])
}
const mid=(a,b)=>a.map((v,i)=>(v+b[i])*.5)
const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
const dist=a=>(a[0]-center.x)**2+((a[1]-center.y)*1.21)**2+(a[2]-center.z)**2
const centerArray=center.toArray()
let intact=0,removed=0
// glTF does not carry shader discards. Convert the opening into a physical
// boundary by splitting only triangles crossing the cut and its soot rim.
hotel.root.updateMatrixWorld(true)
hotel.root.traverse(m=>{
 if(!m.isMesh)return
 const fixed=bucket(),changed=bucket()
 function cut(a,b,c){
  let low=0
  for(let i=0;i<3;i++){
   const v=centerArray[i]
   const h=Math.max(0,Math.min(a[i],b[i],c[i])-v,v-Math.max(a[i],b[i],c[i]))
   low+=h*h*(i===1?1.4641:1)
  }
  if(low>R*R*1.94){fixed.tri(a,b,c);intact++;return}
  if(Math.max(dist(a),dist(b),dist(c))<R*R*.88){changed.tri(a,b,c,true);removed++;return}
  const ab=sq(a,b),bc=sq(b,c),ca=sq(c,a),wide=Math.max(ab,bc,ca)
  if(wide>(low>R*R*1.28?2:.185)){
   if(wide===ab){const p=mid(a,b);cut(a,p,c);cut(p,b,c);return}
   if(wide===bc){const p=mid(b,c);cut(b,p,a);cut(p,c,a);return}
   const p=mid(c,a);cut(c,p,b);cut(p,a,b);return
  }
  const mean=(dist(a)+dist(b)+dist(c))/(3*R*R)
  const chip=.038*Math.sin(Math.floor(a[1]*1.15)*12.8+Math.floor(a[2]*1.73)*16.33)
  if(mean+chip<1){changed.tri(a,b,c,true);removed++}
  else{fixed.tri(a,b,c,false,Math.min(1,.09+(mean-1)*1.43));intact++}
 }
 triangles(m.geometry,m.matrixWorld,null,cut)
 const part=material(m.material,m.material.isMeshBasicMaterial&&m.material.name!=='Wayfinding')
 fixed.add(shell,'Tower / '+m.material.name,part)
 changed.add(door,'Detachable / '+m.material.name,part)
})
assert.ok(intact>500&&removed>200)
const pools=Object.fromEntries(r.sc.children[0].children.map(c=>[c.name,c]))
for(const name of ['Exposed floors and hangers','Severed service lamps']){
 const m=pools[name],out=bucket()
 for(let i=0;i<m.count;i++){
  const mat=new T.Matrix4(),color=new T.Color()
  m.getMatrixAt(i,mat)
  mat.elements[12]-=lot.x;mat.elements[14]-=lot.z
  m.getColorAt(i,color)
  triangles(m.geometry,mat,color,(a,b,c)=>out.tri(a,b,c,true))
 }
 out.add(wreck,name,material(m.material,m.material.isMeshBasicMaterial))
}
// Retain the objects rather than the changing pool indices. Sparks and
// loose fittings leave their batches at different points in the take.
const active=new T.Group();active.name='Cladding, glass and sparks';scene.add(active)
const mats=new Map()
const rec=f.bits.map((b,i)=>{
 const kind=b.plate?'Detached cladding':b.spark?'Welding arc':'Window shards'
 const name=kind+' '+String(i).padStart(3,'0')
 if(!mats.has(b.hex)){
  const x=new T.MeshStandardMaterial({color:b.hex,roughness:b.plate?.58:.2,metalness:.4})
  if(b.spark){x.emissive.set(b.hex);x.emissiveIntensity=7}
  x.name=kind+' '+b.hex.toString(16)
  mats.set(b.hex,x)
 }
 const m=new T.Mesh(pools[kind].geometry,mats.get(b.hex))
 m.name=name;active.add(m)
 return {m,b,p:[],q:[],s:[]}
})
const times=[]
for(let i=1;i<=last;i++){
 if(i>contact)f.step(dt)
 times.push(stamp(i))
 for(const {b,p,q,s} of rec){
  p.push(...b.p.clone().sub(origin).toArray())
  const a=b.q.toArray()
  const sign=q.length&&a.reduce((v,x,j)=>v+x*q[q.length-4+j],0)<0?-1:1
  q.push(...a.map(x=>x*sign))
  const gain=i<contact?0:T.MathUtils.clamp((b.life-b.age)*2.2,0,1)
  s.push(...[b.w,b.h,b.d].map(x=>Math.max(1e-6,x*gain)))
 }
}
for(const {m,p,q,s} of rec){
 tracks.push(new T.VectorKeyframeTrack(m.uuid+'.position',times,p),
  new T.QuaternionKeyframeTrack(m.uuid+'.quaternion',times,q),
  new T.VectorKeyframeTrack(m.uuid+'.scale',times,s))
}
const clip=new T.AnimationClip('Orison / Ninth Bell',6,tracks)
// Three.js GLTFExporter writes GLB blobs using FileReader on the web.
if(!globalThis.FileReader)globalThis.FileReader=class{
 readAsArrayBuffer(blob){
  blob.arrayBuffer().then(raw=>{this.result=raw;this.onloadend?.()})
 }
}
const raw=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[clip]})
assert.equal(new DataView(raw).getUint32(0,true),0x46546c67)
writeFileSync(stem+'.glb',new Uint8Array(raw))
const samples=rec.filter(a=>a.b.plate).map(a=>({name:a.m.name,points:[1,22,27,45,79,111,149,181].map(k=>[k,...a.p.slice(k*3-3,k*3)])}))
const detail={contact,last,fps,center:center.toArray(),origin:origin.toArray(),hit,intact,removed,
 fragments:rec.length,channels:tracks.length,stats:f.stats}
writeFileSync(output+'/orison36.json',JSON.stringify({...detail,samples}))
console.log('Orison export',JSON.stringify(detail),raw.byteLength,'bytes')
