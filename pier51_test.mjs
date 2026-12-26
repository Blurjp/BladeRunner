import * as T from 'three'
import assert from 'node:assert/strict'
import {makePier51,walkPier51,stops51,views51} from './pier51.js'
import {firstTide51,helm51} from './tide51.mjs'
const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({
 fillText:text=>labels.push(text),save(){},restore(){},translate(){},fillRect(){}
})})}
const a=makePier51(),{root}=a
delete globalThis.document
const get=k=>{
 const o=root.getObjectByName(k)
 assert.ok(o,k)
 return o
}
for(const s of ['07 • R. BELL','R. BELL','E. BELL','DUTY LINE','TEMPORARY ROOMS',
 'WEST PIER MATERNITY','ADMISSIONS OPEN','RELIEF BEDS','NIGHT SERVICE OFF'])assert.ok(labels.includes(s),s)
assert.equal(walkPier51('home',NaN,3),false)
assert.equal(walkPier51('west',1461.5,NaN),false)
assert.equal(walkPier51('west',2.9,6),false)
assert.equal(walkPier51('home',1461.5,6),false)
assert.equal(walkPier51('clinic',1461.5,6),false)
for(const [x,z] of [[1469.25,19],[1472,20],[1473,15.54],[1474,15.54],[1454.39,23.292],
 [1464.961,17.29],[1465.23,18.387],[1460.5,26.76],[1461.4,2.674]])assert.ok(!walkPier51('west',x,z))

// Quarter-metre search must reach every examination point, the shared
// kitchen, both sides of the gallery and the former baggage office.
function route(side){
 const west=side==='west',x=west?1461.5:2.9
 const key=(a,b)=>Math.round(a*4)*256+Math.round(b*4)
 const seen=new Set(),paths=[[Math.round(4*x)/4,6]]
 seen.add(key(x,6))
 for(let i=0;i<paths.length;i++){
  const [u,v]=paths[i]
  for(const [dx,dz] of [[-.25,0],[0,-.25],[.25,0],[0,.25]]){
   const a=u+dx,b=v+dz,id=key(a,b)
   if(seen.has(id)||!walkPier51(side,a,b)||!walkPier51(side,u+dx*.5,v+dz*.5))continue
   seen.add(id);paths.push([a,b])
  }
 }
 for(let j=0;j<=100;j++)assert.ok(walkPier51(side,x,3.4+2.6*j/100))
 const places=west?[...Object.values(stops51),{x:1462,z:30},{x:1476.98,z:22},{x:1456,z:20},{x:1467.8,z:18.8}]:
  [{x:-4,z:18.5},{x:4,z:25.73},{x:12,z:19}]
 for(const p of places){
  assert.ok(walkPier51(side,p.x,p.z))
  assert.ok(seen.has(key(p.x,p.z)),JSON.stringify(p))
 }
 return paths.length
}
const counts=[route('home'),route('west')]
for(const id of Object.keys(stops51)){
 const view=views51[id]
 assert.equal(view.length,7)
 assert.ok(view.every(Number.isFinite))
 const [x,y,z,X,Y,Z,fov]=view
 assert.ok(walkPier51('west',x,z),id+' camera')
 assert.ok(fov>24&&fov<65)
 const d=Math.hypot(x-X,y-Y,z-Z)
 assert.ok(d>.6&&d<6)
}

function survey(a,side,radius=.26){
 const obstacles=[]
 const bounds=new T.Box3(),m=new T.Matrix4()
 const x0=side==='home'?2:1460
 a.root.updateMatrixWorld(true)
 a.root.traverseVisible(o=>{
  if(!o.isInstancedMesh)return
  o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m)
   bounds.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
   const {min:l,max:h}=bounds
   if(l.y>3.964||h.y<2.185)continue
   let hit=false
   for(let x=l.x-radius;x<h.x+radius&&!hit;x+=.043)for(let z=l.z-radius;z<h.z+radius;z+=.043){
    if(walkPier51(side,x,z)){
     hit=[x,z].map(x=>+x.toFixed(3));break
    }
   }
   if(hit)obstacles.push([o.name,[l.x,l.y,l.z,h.x,h.y,h.z].map(x=>+x.toFixed(3)),hit])
  }
 })
 return obstacles
}

const ramp=get('Gangway / extending bridge'),tip=new T.Vector3(),pivot=new T.Vector3(),rot=new T.Euler()
const b=firstTide51()
for(const [dock,x] of [['home',5.7],['west',1464.3]]){
 b.dock=dock;b.x=x
 for(let j=0;j<240;j++){
  helm51(b,.05,{weather:.96})
  a.update(b,{outcome:'relief',chair:true,light:true},.05)
  assert.ok(ramp.visible)
  rot.set(b.roll,b.heading,b.pitch,'YZX')
  tip.set(-2.8,1.4,1.59).applyEuler(rot).add(new T.Vector3(b.x,b.heave,b.z))
  pivot.set(x-2.8,2.1,3.4)
  assert.ok(ramp.localToWorld(new T.Vector3(0,0,-1)).distanceTo(tip)<1e-6)
  assert.ok(ramp.localToWorld(new T.Vector3()).distanceTo(pivot)<1e-6)
 }
 assert.deepEqual(survey(a,dock),[])
}
const chair=get('Window / visitor chair'),light=get('Bed seven / reading light')
const cot=get('Relief / hinged cot'),roll=get('Ward / rolled spare bedding')
assert.ok(chair.visible&&light.visible&&cot.visible&&!roll.visible)
for(const outcome of [null,'open','quiet','relief']){
 a.update(b,{outcome},.016)
 assert.ok(!chair.visible&&!light.visible)
 for(const name of ['open','quiet','relief'])assert.equal(get('Admissions / '+name).visible,name===outcome)
 assert.equal(get('Admissions / duty light').visible,outcome!=='quiet')
 if(outcome==='relief'){
  assert.ok(cot.visible&&cot.scale.z<.19&&roll.visible)
  for(let j=0;j<75;j++)a.update(b,{outcome},1/60)
  assert.equal(cot.scale.z,1)
  assert.ok(!roll.visible)
 }else assert.ok(roll.visible&&!cot.visible)
 assert.deepEqual(survey(a,'west'),[])
}
b.dock=null;b.x=850
a.update(b)
assert.ok(!ramp.visible)
const all=new Set(),released=new Set()
let draws=0,triangles=0
root.traverse(o=>{
 if(!o.isMesh)return
 draws++;triangles+=(o.count??1)*(o.geometry.index?.count??o.geometry.attributes.position.count)/3
 if(o.isInstancedMesh){
  all.add(o)
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
 }
 all.add(o.geometry);all.add(o.material)
 if(o.material.map)all.add(o.material.map)
})
for(const o of all)o.addEventListener('dispose',()=>released.add(o))
new T.Scene().add(root)
a.dispose();a.dispose()
assert.equal(root.parent,null)
assert.equal(released.size,all.size)
assert.ok(draws<=94&&triangles<81000)
const headless=makePier51();headless.update(firstTide51());headless.dispose()
console.log('West Pier, boarding and clinic passed',{cells:counts,draws,triangles,released:released.size})

