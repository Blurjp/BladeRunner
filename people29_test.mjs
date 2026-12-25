// Run from V29 with node people29_test.mjs. Observe at a hover so that every
// pedestrian, including the nearest, is in the inspectable instance batches.
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const r={sc:new T.Scene(),room:null,foot:null,d:{x:0,y:20,z:28,yaw:0,light:1}}
const source=['city28.js','street29.js','people29.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
const {pop,street,lots,cast}=new Function('T','r',source+`
 const two24=i=>String(i+1).padStart(2,'0')
 return {pop:people29(r),street:street29(r),lots:route28,cast:greeterIds29}
`)(T,r)
assert.equal(cast.length,lots.length)
assert.equal(new Set(cast).size,lots.length)
const residents=JSON.parse(fs.readFileSync('residents18.json'))
for(const id of cast)assert.ok(residents[id].name)
const coats=pop.root.getObjectByName('Pavement / coats')
const pose=new T.Matrix4()
let checks=0,peak=0
function inspect(a,b,dt,hasShop){
 const ox=a*112,oz=b*112
 r.d.x=ox;r.d.z=oz+28
 pop.step(dt)
 assert.equal(pop.rigCount,0)
 assert.equal(pop.greeter(),null)
 assert.equal(pop.visibleCount,coats.count)
 assert.ok(pop.visibleCount>50)
 assert.equal(pop.umbrellaCount>0,r.d.light===1)
 peak=Math.max(peak,pop.visibleCount)
 for(const batch of pop.root.children){
  assert.ok(batch.count<=batch.instanceMatrix.count)
  assert.ok(batch.instanceMatrix.array.subarray(0,16*batch.count).every(Number.isFinite))
 }
 let vendors=0
 for(let i=0;i<coats.count;i++){
  coats.getMatrixAt(i,pose)
  const x=pose.elements[12]-ox,z=pose.elements[14]-oz
  if(Math.abs(x)>56||Math.abs(z)>56)continue
  if(Math.hypot(x+12.85,z-26.6)<.001){vendors++;continue}
  assert.ok(Math.abs(x)>3.4||z<19||z>40,'Door aisle')
  assert.ok(!street.blocked(x+ox,z+oz,.39),'Street furniture')
  assert.ok(Math.abs(Math.abs(x)-15)>6.51||Math.abs(z-32)>1.82,'Planter')
  for(let sign of [-1,1]){
   for(let j=-1;j<=1;j++){
    assert.ok(Math.hypot(Math.abs(x)-40-2*j,z-40*sign-2)>.56,'Bollard')
   }
  }
  checks++
 }
 assert.equal(vendors,hasShop?1:0)
}
for(const [a,b] of lots)inspect(a,b,.05,true)
inspect(70,-70,.05,false)
for(let i=0;i<300;i++){
 r.d.light=i%3
 inspect(0,0,.81,true)
}
r.d.y=165
pop.step(.05)
assert.equal(pop.visibleCount,0)
assert.equal(pop.umbrellaCount,0)
pop.dispose();pop.dispose();street.dispose()
assert.equal(r.sc.children.length,0)
console.log('PASS',lots.length,'shifts,',checks,'pedestrian positions, peak',peak)
