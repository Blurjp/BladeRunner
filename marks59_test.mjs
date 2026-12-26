import * as T from 'three'
import assert from 'node:assert/strict'
import {marks59} from './marks59.js'
import {history59} from './fare59.mjs'
import {arc59,advanceArc59} from './outside59.mjs'
import {makeAda57} from './ada57.js'
import {makeSylvie58} from './sylvie58.js'
import {makeFinn59} from './finn59.js'
import {makeYard59,worker59} from './yard59.js'
import {makeCradle59} from './cradle59.js'
import {makeHotel56} from './hotel56.js'
import {walkable57,stops57} from './walk57.mjs'

const setups=new Map()
let lines=0
for(let i=0;i<6;i++){
 const w=history59(i)
 for(let j=0;j<180;j++){
  const s=arc59(w),r=s.row,m=marks59(r,s)
  if(s.done){assert.equal(m,null);break}
  if(!r.walk&&[84,88].includes(r.actor)){
   assert.ok(m?.view,r.place+' '+r.text)
   assert.ok(m.ada)
   assert.equal(!!m.sylvie,r.actor===88)
   setups.set(m,r)
   lines++
  }else assert.equal(m,null,r.text)
  const choices=r.choices.map(([id])=>id)
  const key=[i%2?'bell':'pane','hem','cost','credit','ask'].find(k=>choices.includes(k))??choices[0]
  assert.ok(advanceArc59(w,key,i%5))
 }
 assert.ok(arc59(w).done)
}
assert.equal(marks59({actor:84,at:'morning-3',place:'desk'}),null)
for(const place of ['alley','shed','room','desk','bell','pane'])for(const choices of [[],[{},{}]]){
 const row={actor:84,place,at:'outside-1',choices}
 const m=marks59(row)
 assert.ok(m?.view)
 if(!setups.has(m))setups.set(m,row)
}
const V=T.Vector3
const ada=makeAda57(),sylvie=makeSylvie58(),finn=makeFinn59()
const yard=makeYard59(),cradle=makeCradle59(),hotel=makeHotel56()
function stand(actor,p,line,look){
 actor.root.position.set(p.x,p.y,p.z)
 actor.root.rotation.y=p.yaw
 actor.step(3.85,{dt:1,line,look,speaking:true,mouth:.29})
 actor.root.updateMatrixWorld(true)
}
yard.step(1.4,{weather:0,precipitation:false})
yard.root.updateMatrixWorld(true)
for(const [m,r] of setups){
 const [x,y,z,u,v,w,fov]=m.view,tag=r.place+' / '+r.actor+' / '+fov
 const stop=stops57[r.place],level=stop.level||0
 for(const p of [m.ada,m.sylvie].filter(Boolean)){
  assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite))
  assert.equal(walkable57(p.x,p.z,level),p.y,tag)
  assert.ok(Math.hypot(p.x-stop.x,p.z-stop.z)>.94,tag)
 }
 const player=new V(stop.x,m.ada.y+1.55,stop.z)
 stand(finn,worker59,r,player)
 const look=r.place==='shed'?finn.eyes():player
 stand(ada,m.ada,r,look)
 if(m.sylvie)stand(sylvie,m.sylvie,r,look)
 const cast=[ada,...(m.sylvie?[sylvie]:[]),finn]
 const boxes=cast.map(a=>new T.Box3().setFromObject(a.root,true))
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)
  assert.ok(!boxes[i].intersectsBox(boxes[j]),'Actor overlap at '+tag)
 cradle.step(1.4,{height:level,level,door:1,weather:0})
 hotel.step(1.4,{height:level,level,door:1,weather:0})
 for(const obj of [cradle,hotel])obj.root.updateMatrixWorld(true)
 const actor=r.actor===84?ada:sylvie,pos=actor.eyes()
 assert.ok(pos.distanceTo(new V(m.light.x,m.light.y+1.53,m.light.z))<.35,'Unlit '+tag)
 const scene=[yard,cradle,hotel,...cast.filter(a=>actor!==a)]
 const solids=[]
 for(const obj of scene)obj.root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)})
 const head=actor.root.getObjectByName(r.actor===84?'Ada / head':'Sylvie / head')
 for(const shift of [0,.052]){
  const cam=new V(x,y,z).lerp(new V(u,v,w),shift)
  for(const point of [pos,head.localToWorld(new V(-39,0,73)),head.localToWorld(new V(39,0,73)),head.localToWorld(new V(0,-62,102))]){
   const ray=new T.Raycaster(cam,point.clone().sub(cam).normalize(),.032,cam.distanceTo(point)-.04)
   const hits=ray.intersectObjects(solids,false)
   assert.equal(hits.length,0,'Blocked '+tag+' by '+hits[0]?.object.name)
  }
  for(const aspect of [16/9,1,9/20]){
   const camera=new T.PerspectiveCamera(fov+Math.max(0,(1.35-aspect)*22),aspect,.032,440)
   camera.position.copy(cam);camera.lookAt(u,v,w)
   camera.setViewOffset(aspect*1000,1000,0,95,aspect*1000,1000)
   camera.updateMatrixWorld()
   const p=pos.clone().project(camera)
   assert.ok(Math.abs(p.x)<.69&&p.y>.03&&p.y<.76&&p.z>0&&p.z<1,tag+' '+aspect+' '+p.toArray())
  }
 }
}
for(const a of [ada,sylvie,finn,yard,cradle,hotel])a.dispose()
console.log('Outside Room',lines,'lines,',setups.size,'setups, six histories and three aspect ratios')
