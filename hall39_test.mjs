import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
const load=name=>readFileSync(new URL('./'+name+'.js',import.meta.url),'utf8')
const make=Function('document',load('hall39')+'\nreturn hall39')
const labels=new Set(),page={
 createElement(tag){
  assert.equal(tag,'canvas')
  return {getContext:()=>({fillText(v){labels.add(v)},fillRect(){},strokeRect(){}})}
 }
}
const station=Function('document',load('room38')+'\nreturn room38')(undefined)(T)
const {sc}=station
const original=sc.children.slice()
const find=n=>sc.getObjectByName(n)
const q=make(page)(T,sc),root=find('Station 06 / Nightjar concourse')
const wet=find('East pier / storm glass')
const door=find('Nightjar / gate 1'),trolley=find('Harbour / shuttle -1')
assert(root&&wet&&door&&trolley)
for(const text of ['N I G H T J A R','↑   BOARD','A L T E R A T I O N S   ↑'])assert(labels.has(text))
const a=(...r)=>new T.Vector3(...r),arr=(...args)=>new T.Box3(a(...args.slice(0,3)),a(...args.slice(3)))
const free=[
 arr(-2.35,.015,1.18,2.35,2.312,13.028),
 arr(-2.761,.015,1.256,2.761,2.234,4.03),
 arr(-3.119,.171,4.9,-2.35,2.76,7.3),
 arr(2.35,.177,7.15,3.119,2.619,9.25),
 arr(-3.119,.175,9.75,-2.35,2.591,11.45)
]
const owned=new Set(),released=new Set()
function track(x){
 if(!x||owned.has(x))return
 owned.add(x)
 x.addEventListener('dispose',()=>{assert(!released.has(x));released.add(x)})
}
const m=new T.Matrix4(),b=new T.Box3()
let visible=0,triangles=0,items=0,lights=0
sc.updateMatrixWorld(true)
root.traverse(obj=>{
 if(obj.isPointLight){
  lights++
  assert(obj.position.length()>obj.distance+1.2,'No spill at the counter')
  return
 }
 if(!obj.isMesh)return
 track(obj.geometry);track(obj.material);track(obj.material.map)
 if(obj.isInstancedMesh)track(obj)
 const g=obj.geometry
 g.computeBoundingBox()
 assert(g.attributes.position.array.every(Number.isFinite))
 visible++
 for(let j=0;j<(obj.count||1);j++){
  if(obj.isInstancedMesh)obj.getMatrixAt(j,m)
  else m.identity()
  m.premultiply(obj.matrixWorld)
  assert(m.elements.every(Number.isFinite))
  assert(m.determinant()>0)
  b.copy(g.boundingBox).applyMatrix4(m)
  for(const gap of free)assert(!gap.intersectsBox(b),'Blocked clearance '+JSON.stringify(b))
  items++
  triangles+=g.index.count/3
 }
})
assert(visible<80&&triangles<100000&&items>1000&&lights<=4)
const clock=wet.material.uniforms.clock
const start=door.position.x,before=trolley.position.z
for(let i=0;i<30;i++)q.step(.033,i*.033,true)
assert(door.position.x-start>.87)
assert(clock.value===29*.033)
assert(Math.abs(trolley.position.z-before)>5)
for(let i=0;i<30;i++)q.step(.033,i*.033,false)
assert(Math.abs(door.position.x-start)<.005)
q.step(.016,0)
assert.equal(trolley.position.z,before)
const cast=new T.Group()
sc.add(cast)
q.dispose();q.dispose()
assert(released.size===owned.size)
assert.deepEqual(sc.children,[...original,cast])
const second=make(undefined)(T,sc)
second.step(0,0);second.dispose()
assert.deepEqual(sc.children,[...original,cast])
station.dispose()
console.log('Half Fare / hall PASS',{visible,items,triangles,lights,disposed:released.size})
