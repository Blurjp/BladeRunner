import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source=readFileSync(new URL('./rooms41.js',import.meta.url),'utf8')
const factory=Function('document',source+'\nreturn rooms41')
const labels=new Set(),noop=()=>{},canvas={createElement(){return {getContext(){return {
 fillText(s){labels.add(s)},fillRect:noop
}}}}}
const scene=new T.Scene(),q=factory(canvas)(T,scene)
const names=['MERCY GENERAL','RED FINCH','GLASSHOUSE','PARCEL NINE','CROWN GRAND','WEST PRECINCT',
 'MOONRISE','BLUE HOUR','PALMER GYM','NORTHLIGHT NEWS','THE ASSEMBLY','SKYLINE 8']
const sites=[]
for(const z of [87,153]){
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
 if([2,4,7,10].includes(i))gap(-.45,.45,4.74,5.121,1.041,1.441)
 if([2,4,7,10].includes(i))counter.push([x,z+4.99])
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
q.step(.01,11,{x:0,z:0},{})
for(const n of names)assert(!scene.getObjectByName(n+' / fittings').visible)
assert.equal(lights,2)
console.log({count,draws,parts,tris,tally,letters:labels.size})
assert(draws<=150&&tally<385000)
q.dispose();q.dispose()
assert.equal(scene.children.length,0);assert.equal(gone.size,watching.size)
factory(undefined)(T,scene).dispose()
assert.equal(scene.children.length,0)
console.log('Crown Market and Northlight interiors passed')
const buildClues=Function('document',readFileSync(new URL('./clues41.js',import.meta.url),'utf8')+'\nreturn clues41')(canvas)
const clues=buildClues(T,scene)
assert.equal(clues.root.children.length,4)
const files=Array.from({length:4},()=>({mask:0}))
for(const [i,group] of clues.root.children.entries()){
 const [x,z]=sites[[2,4,7,10][i]]
 assert.deepEqual(group.position.toArray(),[x,1.04,z+4.99])
 const a=group.getObjectByName('Uninspected'),b=group.getObjectByName('Opened')
 assert(a.visible&&!b.visible)
 files[i].mask=4
 clues.step(.02,8,{files,site:10,cue:'C2'})
 assert(!a.visible&&b.visible)
}
for(const name of ['S   /   OT-102','CLAIRE SHAW','-08.00','AIR   /   01 M'])assert(labels.has(name))
assert(scene.getObjectByName('Spool').rotation.y>0)
clues.dispose();clues.dispose()
assert.equal(scene.children.length,0)
console.log('Borrowed Names / four evidence mechanisms passed')
