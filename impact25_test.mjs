// Exercise the real vehicle builder and lane controls without a browser.
// Dummy texture loads keep this check independent of decoding or GPU setup.
import assert from 'node:assert/strict'
import * as Three from 'three'
import fs from 'node:fs'
const read=file=>fs.readFileSync(new URL('./'+file+'.js',import.meta.url),'utf8')
const T={...Three,TextureLoader:class {load(url,done){done();return new Three.Texture()}}}
const keys={}
const full=read('fleet24')+'\n'+read('impact25')+'\n'+read('voyage24')
const corridor=new Function('T','keys','cam','driveMeters24','probe17','art24','flare','clamp',full+';return corridor24')(T,keys,{aspect:16/9},()=>{},()=>null,()=>null,null,T.MathUtils.clamp)
const summary=[]
let legs=0
for(let k=0;k<6;k++){
 const owned=new Set()
 const r={c:new T.PerspectiveCamera(55,16/9,.035,320),look:new T.Vector3(),drop:[],sc:new T.Scene(),own:v=>{owned.add(v);return v},sfx:{hit(){}}}
 const d=corridor(r,k)
 const damage=d.impact||new Function('T',read('impact25')+';return impact25')(T)(r,k,d)
 const bucket=r.sc.getObjectByName('South Port • breakaway loads')
 assert.ok(bucket)
 const observed=[]
 for(const obj of bucket.children)if(obj.isInstancedMesh)observed.push(obj,obj.geometry,obj.material)
 const original=new Map()
 for(const o of d.ship.children[0].children)if(o.isMesh){
  for(const a of [o.geometry.attributes.position,o.geometry.attributes.color])original.set(a,a.array.slice())
 }
 const changed=()=>[...original].filter(([a,b])=>a.array.some((v,i)=>v!==b[i])).length
 function clear(auto){
  for(const a in keys)delete keys[a]
  Object.assign(d,{throttle:0,vx:0,vy:0,x:0,y:0,dist:0,hits:0,passed:0,brake:0,auto,cam:0,time:0,paused:false})
  damage.reset()
  assert.equal(damage.health,100);assert.equal(damage.events,0);assert.equal(damage.pieces,0)
  assert.equal(changed(),0)
 }
 const update=dt=>{d.integrate(dt,true);if(!d.impact)damage.step(dt)}
 for(const hz of [14,24,30,60,110]){
  clear(true)
  while(d.dist<740){update(1/hz);assert.equal(damage.events,0,'Cruise '+k+' at '+d.dist+' and '+hz+' Hz')}
  assert.equal(d.hits,6);legs++
  if(!d.rail){
   clear(true);keys.w=true
   while(d.dist<740){update(1/hz);assert.equal(damage.events,0,'Fast cruise '+k+' at '+d.dist+' and '+hz+' Hz')}
   legs++
  }
 }
 const log={name:d.ship.name}
 for(const hz of [16,24,60]){
  clear(false)
  let seen=false,warned=false,peak=0
  while(d.dist<740){
   update(1/hz)
   if(damage.warning)warned=true
   if(!seen&&damage.events){
    assert.ok(damage.health<100&&damage.health>50)
    assert.ok(damage.shake>0&&d.brake>0)
    assert.ok(damage.pieces>24)
    assert.ok(changed()>1)
    seen=true
   }
   if(damage.pieces>peak)peak=damage.pieces
   if(damage.pieces)for(const o of bucket.children)if(o.isInstancedMesh){
    for(let i=0;i<o.count*16;i++)assert.ok(Number.isFinite(o.instanceMatrix.array[i]))
   }
  }
  assert.ok(warned&&seen,'No collision on route '+k)
  assert.equal(damage.events,k===1?3:4)
  if(hz===24)Object.assign(log,{events:damage.events,health:damage.health,peak})
  const events=damage.events
  damage.repair();assert.equal(changed(),0);assert.equal(damage.health,100);assert.equal(damage.events,events)
  legs++
 }
 clear(false)
 keys.s=!!d.rail
 for(let j=0;j<5000&&d.dist<740;j++){
  if(!d.rail&&d.dist>32)keys.d=d.x<(d.road?3.24:d.air?9.9:8)
  update(1/24)
 }
 assert.ok(d.dist>=740);assert.equal(damage.events,0,'Failed side clearance '+k);legs++
 clear(false)
 damage.hit(.24,1);assert.equal(damage.health,76)
 damage.hit(13,-1);assert.equal(damage.health,63)
 damage.hit(100,1);assert.equal(damage.health,0)
 damage.hit(.2,-1);assert.equal(damage.events,3)
 const disposed=[]
 for(const m of new Set(observed))m.addEventListener('dispose',()=>disposed.push(m))
 damage.dispose();assert.equal(changed(),0);damage.dispose()
 assert.equal(disposed.length,new Set(observed).size);assert.equal(bucket.parent,null)
 for(const m of [...owned,...r.drop])m.dispose()
 summary.push(log)
 console.log(log)
}
console.log('Impact lifecycle checks passed on',legs,'complete runs.')
