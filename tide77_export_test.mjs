// node --test tide77_export_test.mjs
// Optional CINEMA77_DIR points to Gannet67/Cinema after the Blender build.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import * as T from 'three'
import {makeCinema76} from './tide76.mjs'
import {captureCinema77,writeCinemaPaint77,omitted77} from './tide77_export.mjs'

// Dry run the real scene and triangle capture without requiring a platform
// canvas dependency. Record draw commands so frame sampling is still tested.
function recorder(samples){
 const glyphs=[]
 const ctx=new Proxy({
  createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
  fillText(s){glyphs.push(s)},
  drawImage(src,x,y,w,h){samples.push([x,y,w,h,...src.glyphs.slice(-3)])}
 },{get:(o,k)=>o[k]??(()=>{})})
 return {glyphs,getContext:()=>ctx,toDataURL:()=>'data:image/png;base64,eA==',
  toBuffer:()=>Buffer.from(glyphs.slice(-3).join('|'))}
}
function capture(t){
 const original=globalThis.document,samples=[]
 globalThis.document={createElement:()=>recorder(samples)}
 t.after(()=>{if(original===undefined)delete globalThis.document;else globalThis.document=original})
 const scene=makeCinema76()
 t.after(()=>scene.dispose())
 const data=captureCinema77(scene)
 return {scene,data,samples}
}
const cm=x=>Math.round(x*1000)/10
const materialNames=['LT_Gilt_01','LT_Velour_02','LT_Titles_03','LT_Jacquard_04','LT_Opal_05','LT_Notice_06','LT_SilverScreen_07']
const triangleCount=r=>r.tri.length/3

test('Native geometry excludes the moving parts and preserves the southern door pivot',t=>{
 const {scene,data}=capture(t)
 assert.deepEqual(data.origin,[-70,.155,-12.5])
 assert.deepEqual(data.meta.ue_anchor_cm,[-9700,-2500,0])
 assert.deepEqual(data.meta.actor_cm,[0,-575,0])
 assert.deepEqual(data.meta.solids_cm,scene.solids.map(([a,b,c,d])=>[a+70,b+70,c+12.5,d+12.5].map(cm)))
 assert.deepEqual(Object.keys(data.mats).sort(),[...materialNames].sort())
 assert.deepEqual(Object.keys(data.images).sort(),[1,2,3,4].map(i=>'T_Cinema_0'+i+'.png'))
 let expected=0
 scene.root.traverse(o=>{
  if(!o.isMesh||omitted77.includes(o.name)||omitted77.includes(o.parent.name))return
  expected+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3
 })
 const n=data.rows.reduce((sum,r)=>sum+triangleCount(r),0)
 assert.equal(n,expected)
 assert.ok(n>20000&&n<60000)
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(const r of data.rows){
  assert.ok(r.tri.every(i=>Number.isInteger(i)&&i>=0&&i<r.xyz.length))
  assert.equal(r.tri.length%3,0)
  for(const field of ['n','clr','uv']){
   assert.equal(r[field].length,r.xyz.length)
   assert.ok(r[field].every(a=>a.every(Number.isFinite)))
  }
  for(const v of r.xyz)for(let j=0;j<3;j++){
   lo[j]=Math.min(lo[j],v[j]);hi[j]=Math.max(hi[j],v[j])
  }
 }
 assert.deepEqual(lo.map(cm),[-700,-158.2,-20.4])
 assert.deepEqual(hi.map(cm),[700,700,623.9])
})

test('All four UV corners line up with the front of the two native plate swaps',t=>{
 const {data}=capture(t)
 for(const [slot,plate,number] of [['LT_Notice_06','notice_cm',3],['LT_SilverScreen_07','screen_cm',4]]){
  const rows=data.rows.filter(r=>r.mat===slot)
  assert.equal(rows.length,1)
  const [r]=rows
  assert.equal(r.xyz.length,4);assert.equal(r.tri.length,6)
  assert.equal(data.mats[slot].texture,'T_Cinema_0'+number+'.png')
  const {center:[x,y,z],size:[w,h]}=data.meta[plate]
  assert.deepEqual(r.uv.map(uv=>uv.join(',')).sort(),['0,0','0,1','1,0','1,1'])
  for(const [i,[u,v]] of r.uv.entries()){
   const expected=[x+(u-.5)*w,-y,z+(v-.5)*h]
   assert.ok(r.xyz[i].every((n,j)=>Math.abs(n*100-expected[j])<.002))
   assert.ok(r.n[i][1]<-.999)
  }
 }
})

test('All exported triangles leave the front aisle, seat, moving reel spokes and actor clear',t=>{
 const {data}=capture(t)
 const meshes=data.rows.map(r=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(r.xyz.flat(),3))
  g.setIndex(r.tri)
  return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 })
 t.after(()=>{for(const o of meshes){o.material.dispose();o.geometry.dispose()}})
 const ray=(p,dir,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...dir),0,far).intersectObjects(meshes,false)
 for(const x of [-1.28,-.62,0,.62,1.28])for(const h of [.05,.92,1.77,2.79,3.047])
  assert.equal(ray([x,-.36,h],[0,1,0],.87).length,0)
 for(const x of [-4,-2,0,2,4])for(const y of [1.21,3.25,5.75]){
  assert.equal(ray([x,y,.02],[0,0,1],2.08).length,0)
  assert.ok(ray([x,y,.002],[0,0,-1],.004).length>0)
 }
 assert.equal(ray([6.43,5.264,.475],[0,0,1],.199).length,0)
 for(const x of [-4.34,-3.66])assert.equal(ray([x+.155,4.255,1.83],[0,1,0],.109).length,0)
})

test('Four prior notices, four alternate cuts and three independent 64-frame contact sheets',async t=>{
 const {scene,data,samples}=capture(t)
 const written={}
 const names=await writeCinemaPaint77(scene,data,()=>recorder(samples),(name,bytes)=>{written[name]=bytes})
 assert.equal(names.size,15)
 const meta=data.meta
 assert.deepEqual(meta.variants.LT_SilverScreen_07,{Crop:'T_Film_Crop.png',Mask:'T_Film_Mask.png',Leader:'T_Film_Leader.png',Quiet:'T_Film_Quiet.png'})
 assert.deepEqual(meta.atlases,{Full:'T_Atlas_Full.png',Crop:'T_Atlas_Crop.png',Mask:'T_Atlas_Mask.png'})
 for(const [name,text] of Object.entries({Name:'IN REVIEW',Delay:'COVER',Erase:'ON DUTY',Share:'HELD'})){
  const file=meta.variants.LT_Notice_06[name]
  assert.equal(file,'T_Board_'+name+'.png')
  assert.ok(written[file].toString().endsWith(text))
 }
 assert.equal(samples.length,192)
 for(const [n,sample] of samples.entries()){
  const i=n%64
  assert.deepEqual(sample.slice(0,4),[i%8*512,Math.floor(i/8)*288,512,288])
  assert.equal(sample[4],'PRACTICAL TEST  /  06:10')
  assert.equal(sample[5],['FULL GATE','APERTURE','MASKED PRINT'][Math.floor(n/64)])
  assert.equal(Number(sample[6]),Math.round(i*144/64))
 }
})

if(process.env.CINEMA77_DIR)test('Final native manifest, FBX, GLB and all 15 PNGs match the source',t=>{
 const read=name=>readFileSync(join(process.env.CINEMA77_DIR,name))
 const {data}=capture(t),name=data.model,info=JSON.parse(read('manifest.json'))[name]
 assert.equal(read(name+'.fbx').toString('ascii',0,18),'Kaydara FBX Binary')
 assert.equal(read(name+'.glb').toString('ascii',0,4),'glTF')
 assert.ok(read(name+'.blend').length>100000)
 assert.equal(info.triangles,data.rows.reduce((n,r)=>n+triangleCount(r),0))
 assert.deepEqual(info.solids_cm,data.meta.solids_cm)
 assert.deepEqual(Object.keys(info.materials).sort(),[...materialNames].sort())
 const dimensions={}
 function check(file,w,h){
  const payload=read(file)
  assert.equal(payload.toString('ascii',1,4),'PNG')
  assert.deepEqual([payload.readUInt32BE(16),payload.readUInt32BE(20)],[w,h])
  dimensions[file]=[w,h]
 }
 for(const [i,dims] of [[2048,2048],[1536,768],[512,202],[768,432]].entries())check('T_Cinema_0'+(i+1)+'.png',...dims)
 for(const [slot,set] of Object.entries(info.variants))
  for(const filename of Object.values(set))check(filename,...dimensions[info.materials[slot].texture])
 for(const filename of Object.values(info.atlases))check(filename,4096,2304)
 assert.equal(Object.keys(dimensions).length,15)
})
