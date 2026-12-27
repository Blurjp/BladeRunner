import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTowers65} from './towers65.mjs'
import {clear64} from './drive64.mjs'
import {floors65} from './lifts65.mjs'

const a=makeTowers65(),{root,solids,contacts}=a
assert.equal(contacts.length,6)
assert.equal(solids.length,4)
assert.equal(solids[0].length,0,'keep street clear')
root.updateMatrixWorld(true)
let draws=0,triangles=0
const opaque=[]
root.traverse(o=>{
 if(!o.isMesh)return
 draws++
 triangles+=o.geometry.index.count*(o.count||1)/3
 if(o.isInstancedMesh){
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
 }
 if(!o.material.transparent)opaque.push(o)
})
assert.ok(draws<20&&triangles<110000)
assert.ok(root.userData.labels.includes('HEARING ROOM'))
assert.ok(root.userData.labels.includes('THE EXCHANGE'))
const vec=(...args)=>new T.Vector3(...args)
const trace=(x,y,z,a,b,c)=>{
 const d=vec(a-x,b-y,c-z)
 return new T.Raycaster(vec(x,y,z),d.clone().normalize(),0,d.length()).intersectObjects(opaque,false)
}
function open(...args){
 const hits=trace(...args)
 if(hits.length){
  const {object,instanceId,point}=hits[0]
  assert.fail('Obstruction '+object.name+' #'+instanceId+' at '+point.toArray()+' along '+args)
 }
}
function supported(x,y,z){
 const top=trace(x,y+.169,z,x,y-.1,z)[0]?.point.y
 assert.ok(Math.abs(top-y)<.026,'No level deck at '+[x,y,z]+' vs '+top)
}
// Isolate the static upper-floor colliders from the street map and moving doors.
const venue=solids.map(s=>Object.assign([...s],{contains65:()=>true}))
const free=(l,x,z)=>clear64(x,z,venue[l],[])
for(const {side,floor:l,x,y,z,actor,inspect} of contacts){
 assert.equal(y,floors65[l])
 for(const [X,Z] of [[x,z],actor,inspect,[17,side*18.46]]){
  assert.ok(free(l,X,Z),'inaccessible point '+[l,X,Z])
  supported(X,y,Z)
  open(X,y+.07,Z,X,y+2.02,Z)
 }
 open(x,y+1.6,z,actor[0],y+1.52,actor[1])
 for(let i=0;i<=70;i++)for(const X of [16,17,18]){
  const Z=side*(12.75+i*.075)
  assert.ok(free(l,X,Z),'central aisle '+[l,X,Z])
 }
 for(let i=0;i<=117;i++)for(const Z of [14.85,15.52,16.01])
  assert.ok(free(l,11.15+i*.10,side*Z),'transverse aisle '+[l,i,Z])
 for(const h of [.093,1.65,2.02]){
  open(11.164,y+h,side*15.39,22.838,y+h,side*15.39)
  open(17,y+h,side*12.75,17,y+h,side*18.57)
 }
 for(let i=0;i<=124;i++){
  const x=10.80+i*.10
  if(l!==2||x<15.5||x>18.5)assert.ok(!free(l,x,side*12.323),'unprotected facade')
  if(x<16.06||x>17.94)assert.ok(!free(l,x,side*18.36),'unprotected back')
 }
 for(let i=0;i<60;i++)for(const X of [10.827,23.162])
  assert.ok(!free(l,X,side*(12.411+i*.099)),'unprotected wall')
}
const y=floors65[2]
for(let i=0;i<=246;i++){
 const z=-12.30+.10*i
 for(const x of [15.567,18.437])assert.ok(!free(2,x,z),'bridge edge '+[x,z])
 for(const x of [16,17,18])assert.ok(free(2,x,z),'bridge obstruction '+[x,z])
}
for(const z of [-12.31,-12.284,-12.192,-11.93,-7.02,0,5.9,12.232,12.31])
 supported(17,y,z)
for(const x of [16,17,18])for(const h of [.069,1.68,2.138])
 open(x,y+h,-18.16,x,y+h,18.16)
for(const x of [16.16,17,17.84])open(x,y+1.65,-18.61,x,y+1.65,18.61)
open(14.45,y+1.65,.687,19.55,y+1.65,.687)
// The dialogue results move physical props, and loading a previous save
// must restore them without allocating more draw calls or changing routes.
function topAt(x,z,floor){
 const y=floors65[floor]
 return trace(x,y+1.68,z,x,y-.01,z)[0]?.point.y-y
}
const mail=()=>topAt(20.523,13.984,1)
const disc=()=>topAt(21.229,13.69,3)
const breakfast=()=>topAt(13.965,13.93,2)
const meal=()=>topAt(12.38,16.805,3)
const weight=()=>topAt(13.737,-13.744,3)
const original=[mail(),disc(),breakfast(),meal(),weight()]
a.update(2,1,{opened:false,disc:true,place:'radioProp',result:{bed:false,trial:true,last:'leave'}})
assert.ok(mail()<original[0]-.005)
assert.ok(disc()<original[1]-.01)
assert.ok(breakfast()<original[2]-.029)
assert.ok(meal()>original[3]+.029)
assert.ok(weight()>original[4]+.027)
for(const sky of [0,1,2])a.update(11.9,sky,{})
assert.deepEqual([mail(),disc(),breakfast(),meal(),weight()],original)
a.dispose()
console.log('Towers 65 • six sets, shaft clearance, actor pads, crossing and barriers checked • '+draws+' batches, '+triangles+' triangles')

