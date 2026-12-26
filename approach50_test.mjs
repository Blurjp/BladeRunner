// Use the production 3D meshes and walk routine without a renderer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {makeApron48} from './apron48.js'
import {makeLower49,floor49} from './lower49.js'
import {makeBerth50,points50,floor50} from './berth50.js'
import {makeEllis50} from './ellis50.js'
import {path49,destination49,ray49,surface49,rideStep49,checkFoot49,dist49} from './paths49.mjs'
const source=readFileSync(new URL('./below49.js',import.meta.url),'utf8')
const movement=source.slice(source.indexOf('function walkLower49('),source.indexOf('function guided49('))
const keys={},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const walk=new Function('keys','clamp','turn17','surface49','rideStep49',movement+';return walkLower49')(
 keys,(x,a,b)=>Math.max(a,Math.min(b,x)),wrap,surface49,rideStep49)
const r={c:new T.PerspectiveCamera()}
const q={actor:{a:{o:new T.Group(),shadow:new T.Group()}}}
const D=-6.9,dest=destination49
const start=id=>({foot:{...dest(id),pitch:0},under49:{gate:1,ride:null,lift:0}})
assert.deepEqual(dest('ellis'),{x:26,y:D,z:-40.86,yaw:0})
assert.deepEqual(dest('bridge'),{x:26,y:D,z:-39.47,yaw:0})
for(const k of Object.keys(points50)){
 const p=dest(k)
 assert.equal(p.y,D)
 assert.equal(surface49(p.x,p.z,p.y,true),D)
 assert.equal(surface49(p.x,p.z,0,true),null)
 assert.equal(surface49(p.x,p.z,p.y,false),null)
 assert.equal(path49(dest('door'),p,false),null)
 assert.ok(checkFoot49(p,start(k).under49))
 assert.ok(!checkFoot49(p,null))
}
assert.equal(dest('__proto__'),null)
assert.equal(floor49(26,-37),D)
assert.equal(floor50(26,-37),D)
for(const [x,z] of [[24.57,-39.43],[27.76,-39.36],[26.53,-42.25],[26.33,-42.2],[10.4,-43],[31.1,-43],[25.93,-50.62]]){
 assert.equal(surface49(x,z,D,true),null)
}
assert.equal(ray49(dest('bridge'),dest('walk'),true),false,'Ellis stands in the direct line')
assert.ok(ray49({x:25.56,z:-36,y:D},{x:25.56,z:-43.27,y:D},true),'clear passage on his left')
const apron=makeApron48(T),lower=makeLower49(T),berth=makeBerth50(T),ellis=makeEllis50(T)
const scene=new T.Scene()
scene.add(lower.root,berth.root,apron.root,ellis.root)
ellis.root.position.set(26.53,D,-42.25)
ellis.root.rotation.y=Math.atan2(26-26.53,-40.86+42.25)
lower.update(0,{door:1})
scene.updateMatrixWorld(true)
const labels=berth.root.userData.signs
for(const label of ['5816','E. WARD','TIDE HOUSE','WEST PIER','03:17','LEAVE BATTERY OUT'])assert.ok(labels.includes(label),label)

// Clear each side of the rail gap, the former silhouette houses and all
// lane furniture in both story states. Project the actor and each mesh
// into a keep-out volume expanded by the player's 26 cm shoulder.
const matrix=new T.Matrix4(),bounds=new T.Box3()
let tested=0
function footprint(name,box){
 const {min:l,max:h}=box
 if(h.z< -51||l.z> -36.85||l.x>31.6||h.x<10.37||h.y<D+.095||l.y>D+1.86)return
 tested++
 for(let x=l.x-.26;x<h.x+.26;x+=.045)for(let z=l.z-.26;z<h.z+.26;z+=.045){
  if(z> -36.91)continue
  if(surface49(x,z,D,true)!==null)assert.fail(name+' intersects walk at '+[x,z].join(', '))
 }
}
for(const group of [lower,apron,berth]){
 group.root.traverse(o=>{
  if(!o.isInstancedMesh)return
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix)
   matrix.premultiply(o.matrixWorld)
   footprint(o.name,bounds.copy(o.geometry.boundingBox).applyMatrix4(matrix))
  }
 })
}
footprint('Ellis Ward',new T.Box3().setFromObject(ellis.root,true))
assert.ok(tested>550)
const boat=lower.root.getObjectByName('Pilot launch / canal watch')
let max=-Infinity,min=Infinity
for(let j=0;j<174;j++){
 lower.update(j*.44,{door:1,rain:.76,wind:.92})
 boat.updateWorldMatrix(true,true)
 bounds.setFromObject(boat)
 min=Math.min(min,bounds.min.x);max=Math.max(max,bounds.min.x)
}
assert.ok(min>31&&max-min>16,'boat must move without sweeping into bridge or homes')

let frames=0,saves=0,trips=0
function frame(f,dt){
 const before={...f.foot}
 walk(r,q,f,dt)
 const p=f.foot
 assert.ok(Math.hypot(p.x-before.x,p.z-before.z)<=4.24*dt+1e-6)
 assert.ok(Math.abs(p.y-before.y)<=2.21*dt+1e-6)
 assert.ok(checkFoot49(p,f.under49))
 assert.ok(r.c.position.toArray().every(Number.isFinite))
 if(frames++%43===0){
  const copy=JSON.parse(JSON.stringify(f))
  assert.ok(checkFoot49(copy.foot,copy.under49));saves++
 }
}
function testRoute(a,b){
 const order=path49(dest(a),dest(b))
 const route=a+' to '+b
 assert.ok(order?.length,route)
 let prev=dest(a)
 for(const step of order){assert.ok(ray49(prev,step,true),route);prev=step}
 for(const first of [false,true]){
  const f=start(a);f.first=first
  q.auto48=order.slice()
  let count=0
  while(q.auto48&&count++<2500)frame(f,first?1/60:[.064,.076,.0142,.0421][count%4])
  assert.ok(dist49(f.foot,dest(b))<1e-6,route+' stalled at '+JSON.stringify(f.foot))
  assert.equal(f.foot.yaw,dest(b).yaw)
  assert.equal(q.auto48,null);trips++
 }
}
const flats=['flat1','flat2','flat3','flat4','flat5','flat6']
for(const room of flats){
 for(const to of ['top','door','liftBottom','bridge','walk','ellis']){
  testRoute(to,room)
  testRoute(room,to)
 }
 for(const next of flats)if(next!==room)testRoute(room,next)
}
for(const from of ['laundry','pump','kitchen','street'])testRoute(from,'ellis')
// Manual walking, including a blocked approach, lateral step around
// Ellis, continuing through door 5 and walking back down the ramp.
const f=start('bridge')
function key(k,n){
 keys[k]=true
 for(let i=0;i<n;i++)frame(f,1/60)
 delete keys[k]
}
key('w',81)
assert.ok(f.foot.z>=-41.58&&f.foot.z< -41.52)
key('a',13);key('w',39);key('d',15);key('w',147)
assert.ok(f.foot.z< -48.55&&Math.abs(f.foot.x-dest('flat5').x)<.1)
key('s',149);key('a',15);key('s',97)
assert.ok(f.foot.z> -39.95)
for(const s of [lower,apron,berth,ellis])s.dispose()
assert.equal(scene.children.length,0)
console.log('Tide House approach passed',{trips,frames,saves,tested})
