import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source=readFileSync(new URL('./rooms43.js',import.meta.url),'utf8')
const factory=Function('document',source+'\nreturn rooms43')
const labels=new Set(),noop=()=>{},canvas={createElement(){return {getContext(){return {
 fillText(s){labels.add(s)},fillRect:noop
}}}}}
const scene=new T.Scene(),q=factory(canvas)(T,scene)
const names=['EMBER BATHS','AEROPOST','DAYBREAK LAUNDRY','HELIX LABS','CROWN RELAY','PEARL CINEMA','THE ORIOLE','KITE CLINIC','HOURGLASS BAR','DAWN BUREAU','SUNLINE HANGAR','NIMBUS HOUSE']
const sites=[]
for(const z of [351,417]){
 for(const x of [-19.5,-7.5,7.5,19.5])sites.push([x,z])
 for(const x of [-12,12])sites.push([x,z+30])
}
const gaps=[],mag=new T.Matrix4(),box=new T.Box3(),counter=[],watching=new Set(),gone=new Set()
for(const [i,[x,z]] of sites.entries()){
 const b=scene.getObjectByName(names[i]);assert(labels.has(names[i]))
 assert.deepEqual(b.position.toArray(),[x,0,z])
 const gap=(l,r,a,b,low=.039,high=2.08)=>gaps.push(new T.Box3(new T.Vector3(x+l,low,z+a),new T.Vector3(x+r,high,z+b)))
 gap(-1.25,1.25,-.77,.48,.039,2.46)
 gap(-3.35,3.35,.467,4.59)
 gap(-3.35,-1.29,4.59,5.47)
 gap(1.29,3.35,4.59,5.47)
 gap(-.23,.23,5.24,5.88)
 if([2,4,6,10].includes(i))gap(-.45,.45,4.74,5.121,1.041,1.441)
 if([2,4,6,10].includes(i))counter.push([x,z+4.99])
}
function watch(o){
 if(!o||watching.has(o))return
 watching.add(o)
 o.addEventListener('dispose',()=>{assert(!gone.has(o));gone.add(o)})
}
const found=new Set()
scene.updateMatrixWorld(true)
let tris=0,count=0,parts=0,lights=0
q.root.traverse(o=>{
 if(o.isLight)lights++
 if(!o.isMesh)return
 watch(o.geometry);watch(o.material);watch(o.material.map)
 if(o.isInstancedMesh)watch(o)
 count++
 o.geometry.computeBoundingBox()
 for(let j=0;j<(o.count||1);j++){
  if(o.isInstancedMesh)o.getMatrixAt(j,mag)
  else mag.identity()
  mag.premultiply(o.matrixWorld)
  assert(mag.determinant()>0&&mag.elements.every(Number.isFinite))
  box.copy(o.geometry.boundingBox).applyMatrix4(mag)
  const bounds=[]
  if(o.name==='Enamel lettering'){
   const points=o.geometry.attributes.position
   for(let k=0;k<points.count;k+=4)bounds.push(new T.Box3().setFromPoints([0,1,2,3].map(j=>new T.Vector3().fromBufferAttribute(points,k+j))).applyMatrix4(mag))
  }else bounds.push(box)
  for(const part of bounds)for(const gap of gaps)assert(!gap.intersectsBox(part),'Blocked doorway, aisle or interaction '+JSON.stringify(part))
  for(const [x,z] of counter){
   if(box.containsPoint(new T.Vector3(x,1.0399,z)))found.add(x+'|'+z)
  }
  parts++
  tris+=o.geometry.index.count/3
 }
})
assert.equal(found.size,4)
let draws=0,tally=0
for(const [i,[x,z]] of sites.entries()){
 q.step(.016,10.97,{x,z:z+3.72},{})
 const o=scene.getObjectByName(names[i]+' / fittings')
 assert(o.visible&&o.parent.visible)
 let n=0,tri=0
 q.root.traverseVisible(m=>{if(m.isMesh){n++;tri+=(m.count||1)*m.geometry.index.count/3}})
 draws=Math.max(draws,n);tally=Math.max(tally,tri)
}
// Animated props have independent pivots. Off-screen movement can be skipped.
for(const [index,name] of [[1,'Air mail'],[2,'Spin cycle'],[4,'Street reel'],[5,'Matinee'],[8,'Falling sand'],[9,'Second hand 0'],[10,'Service cradle'],[11,'Sky traffic']]){
 const [x,z]=sites[index],p={x,z:z+4},m=scene.getObjectByName(name)
 assert(m)
 const snap=()=>[...m.position.toArray(),m.rotation.z]
 q.step(.028,6,p,{})
 const a=snap()
 q.step(.028,7.137,p,{})
 const b=snap()
 assert.notDeepEqual(a,b,name)
 q.step(.028,8,{x:0,z:0},{})
 assert.deepEqual(snap(),b,name)
}
// Check opening from either side and the cross section of the actual aisle.
for(const [i,[x,z]] of sites.entries()){
 const m=scene.getObjectByName(names[i]+' / automatic doors')
 assert(m)
 const gap=dz=>{
  q.step(.076,0,{x,z:z+.422+dz},{})
  m.getMatrixAt(1,mag)
  return mag.elements[12]-mag.elements[0]*.5
 }
 for(const sign of [-1,1]){
  assert(gap(sign*6)<.05)
  const mid=gap(sign*3)
  assert(mid>.5&&mid<1.2)
  assert(gap(sign*1.89)>1.258)
  assert(gap(0)>1.258)
 }
}
q.step(.01,11,{x:0,z:0},{})
for(const n of names)assert(!scene.getObjectByName(n).visible)
assert.equal(lights,2)
console.log({count,draws,parts,tris,tally,letters:labels.size})
assert(draws<=150&&tally<385000)
q.dispose();q.dispose()
assert.equal(scene.children.length,0);assert.equal(gone.size,watching.size)
factory(undefined)(T,scene).dispose()
assert.equal(scene.children.length,0)
console.log('Bellweather and Meridian interiors passed')
// Evidence keeps its own case index and can be restored in any order.
// Both state groups are free of the walkable aisle and clear of the countertop.
const clueSource=readFileSync(new URL('./clues43.js',import.meta.url),'utf8')
const items=Function('document',clueSource+'\nreturn clues43')(canvas)(T,scene)
const expected=[
 [26,7.5,351,'Claim wheel','37','37'],
 [34,-12,447,'Flight recorder','AUTO   /   ROUTE 7','ROOF 3    11 MIN'],
 [30,-19.5,417,'Room clock','05:12','05:23'],
 [28,-12,381,'Delay spool','SYNC','11 MIN']
]
assert.equal(items.root.children.length,4)
items.root.updateMatrixWorld(true)
for(const [i,[site,x,z,name,a,b]] of expected.entries()){
 const m=items.root.children[i]
 assert.equal(m.name,name)
 assert.equal(m.userData.site,site)
 assert.equal(m.userData.case,8+i)
 assert.deepEqual(m.position.toArray(),[x,1.04,z+4.99])
 const closed=m.getObjectByName('Uninspected'),opened=m.getObjectByName('Opened')
 assert(closed.getObjectByName(a)&&opened.getObjectByName(b))
 for(let n=0;n<16;n++){
  const files=Array.from({length:12},(_,idx)=>({mask:idx<8?7:n&(1<<(idx-8))?4:0}))
  items.step(.15,5,{site,files})
  assert.equal(opened.visible,!!(n&(1<<i)))
  assert.equal(!opened.visible,closed.visible)
 }
 const bounds=new T.Box3().setFromObject(m)
 assert(bounds.min.y>1.039&&bounds.max.y<1.268)
 assert(bounds.min.z>z+4.63&&bounds.max.z<z+5.24)
 assert(bounds.min.x>x-.277&&bounds.max.x<x+.277)
}
const reel=scene.getObjectByName('Reel'),before=reel.rotation.y
items.step(.17,3,{site:26})
assert.equal(reel.rotation.y,before)
items.step(.17,4,{site:28})
assert(reel.rotation.y>before)
items.root.traverse(o=>{
 if(!o.isMesh)return
 watch(o.geometry);watch(o.material);watch(o.material.map)
 if(o.isInstancedMesh)watch(o)
})
items.dispose();items.dispose()
assert.equal(scene.children.length,0)
assert.equal(gone.size,watching.size)

// Reuse the two point lights without changing shader variants across wards.
const oldSource=readFileSync(new URL('./rooms42.js',import.meta.url),'utf8')
const lower=Function('document',oldSource+'\nreturn rooms42')(undefined)(T,scene)
const higher=factory(undefined)(T,scene,lower)
const practicals=[]
scene.traverse(o=>{if(o.isPointLight)practicals.push(o)})
assert.equal(practicals.length,2)
for(const z of [219,351,315,447,285,417]){
 const p={x:z%66===21?-19.5:-12,z:z+3.72}
 lower.step(.04,1,p,{})
 higher.step(.04,1,p,{})
 for(const l of practicals)assert(l.intensity>1&&Math.abs(l.position.z-p.z)<3)
}
higher.dispose();lower.dispose()
assert.equal(scene.children.length,0)
console.log('Four evidence mechanisms and light sharing passed')
