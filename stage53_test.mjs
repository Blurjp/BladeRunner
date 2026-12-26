// Render all transitions without a canvas. Exercise the actual crossing,
// elevator and story state machines, not a collection of hand-set poses.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stage53} from './stage53.js'
import {stage52} from './stage52.js'
import {tour52} from './tour52.mjs'
import {tour53} from './tour53.mjs'
import {cue52} from './crossing52.mjs'
import {order53,walkTime53,deck53,checkCrossing53,upgrade53} from './pilot53.mjs'
import {points53,floor53} from './orchard53.js'

const s=stage53(),{scene,c}=s,old=stage52()
const {w,q,play}=tour52(2)
const find=k=>scene.getObjectByName(k),pos=k=>find(k).getWorldPosition(new T.Vector3())
const orchard=find('8 Orchard Rise'),june=find('June Price'),eli=find('Eli / daybreak')
const ramp=find('Orchard Rise / telescoping emergency bridge'),oldRamp=find('Gangway / extending bridge')
const windows=find('Orchard Rise / eleven answering windows'),color=new T.Color()
const assets=new Set(),freed=new Set()
let houses=0,frames=0,sightlines=0,original=0,sequences=0,steps=0
scene.traverse(o=>{if(o.name==='Orchard Rise / glasshouse')houses++})
assert.equal(houses,1)
for(const root of [orchard,june,ramp,find('Dry Weight / evidence')])root.traverse(o=>{
 if(!o.isMesh)return
 assets.add(o.geometry);assets.add(o.material)
 if(o.material.map)assets.add(o.material.map)
 if(o.isInstancedMesh)assets.add(o)
})
for(const a of assets)a.addEventListener('dispose',()=>freed.add(a))
const ray=new T.Raycaster()
function solid(){
 const list=[]
 orchard.traverseVisible(g=>{
  if(g.isMesh&&!g.material.transparent&&g!==windows)list.push(g)
 })
 return list
}
function clear(to,list){
 const dir=to.clone().sub(c.position)
 ray.far=dir.length()-.055
 ray.set(c.position,dir.normalize())
 sightlines++
 return !ray.intersectObjects(list,false).length
}
function frame(shot=null,dt=.08,feet=0){
 const saved=JSON.stringify(w)
 s.step(w,q,dt,feet)
 assert.equal(JSON.stringify(w),saved,'The renderer wrote into the save')
 assert(c.matrixWorld.elements.every(Number.isFinite)&&c.projectionMatrix.elements.every(Number.isFinite))
 if(shot)assert.equal(c.userData.shot,shot)
 assert.equal(ramp.visible,w.b.dock==='orchard')
 assert.equal(oldRamp.visible,['west','home'].includes(w.b.dock))
 assert.equal(june.visible,!!w.x52?.done)
 frames++
}
function answers(count){
 for(let j=0;j<11;j++){
  windows.getColorAt(j,color)
  assert.equal(color.r>1,j<count)
 }
}
// Legacy shots retain their framing. The signal now passes through the
// glazing to actual lights behind the trees, visible from West Exchange.
for(const cue of play){
 if(!['ward','bridge','stem','car1','wife','wide','roofreply','rooftest'].includes(cue))continue
 q.line52=cue52(w)
 frame()
 old.step(w,q,.08,0)
 assert.equal(old.c.userData.shot,c.userData.shot)
 assert(c.position.distanceTo(old.c.position)<1e-7)
 assert(Math.abs(c.quaternion.dot(old.c.quaternion))>1-1e-7)
 original++
 if(cue!=='roofreply')continue
 for(let i=0;i<11;i++){
  q.clock=.185*i+.02;frame('windows');answers(i+1)
  sequences++
 }
 scene.updateMatrixWorld(true)
 const list=solid()
 for(let i=0;i<11;i++){
  const m=new T.Matrix4()
  windows.getMatrixAt(i,m);m.premultiply(windows.matrixWorld)
  const p=new T.Vector3().setFromMatrixPosition(m)
  const projected=p.clone().project(c)
  assert(Math.abs(projected.x)<1&&Math.abs(projected.y)<1)
  let visible=0
  for(const dx of [-.53,0,.53])for(const dy of [-.76,0,.76]){
   if(clear(p.clone().add(new T.Vector3(dx,dy,0)),list))visible++
  }
  assert(visible>=2,'Window obscured '+i)
 }
}
old.dispose()
assert(original>=8&&sequences===11)
assert(w.seated&&w.x52.done&&upgrade53(w))
q.line52=null
const key=k=>assert(order53(w,q,k),k)
function travel(to){
 key('g')
 for(let i=0;i<500&&!w.b.dock;i++){
  walkTime53(w,q,.125)
  if(i%11===0)frame('pilot')
 }
 assert.equal(w.b.dock,to)
 assert(checkCrossing53(w))
 frame('pilot');key('e')
}
key('5');travel('orchard')
const list=solid()
function walk(k){
 key(k)
 assert(q.walk)
 for(let i=0;q.walk&&i<850;i++){
  const feet=walkTime53(w,q,.09),p=deck53(w)
  steps++
  if(i%3&&q.walk&&w.p.area==='orchard')continue
  frame(null,.09,feet)
  assert(checkCrossing53(w))
  if(w.p.area==='boat'&&w.p.z>1.59){
   const lip=ramp.localToWorld(new T.Vector3(0,0,Math.hypot(1.81,.7)*(3.4-w.p.z)/1.81))
   assert(lip.distanceTo(new T.Vector3(p.x,p.y,p.z))<.005)
  }
  if(w.p.area!=='orchard')continue
  assert(eli.visible,'Unexpected first-person cut at '+JSON.stringify(w.p))
  assert(Math.abs(eli.position.y-p.y-.012)<1e-6)
  assert(clear(new T.Vector3(p.x,p.y+1.52,p.z),list),'Blocked view '+JSON.stringify(w.p))
 }
 assert(!q.walk)
}
for(const k of ['1','2','3','4'])walk(k)
for(const [id,p] of Object.entries(points53)){
 w.p={area:'orchard',...p}
 for(const pitch of [-.89,.66])for(const view of [0,1]){
  w.pitch=pitch;w.view=view;frame()
  if(view===1)assert(!eli.visible)
  if(c.position.z< -25.38){
   const ground=floor53(c.position.x,c.position.z)
   if(ground!==null)assert(c.position.y>ground+1.24,id)
  }
 }
}
w.pitch=-.081;w.view=0
const checkPoint=(name,dy=0)=>{
 const point=pos(name);point.y+=dy
 const xy=point.clone().project(c)
 assert(Math.max(Math.abs(xy.x),Math.abs(xy.y))<.96&&xy.z<1,name)
 assert(clear(point,list),name)
}
for(const shot of ['shelter','store','watch','graft','cups','portrait','work','cup','offer','listen','wide']){
 const place=['shelter','store','watch'].includes(shot)?shot:'graft'
 w.p={area:'orchard',...points53[place]}
 w.orchard53={place}
 w.talk=true
 const gesture=['work','cup','offer','listen'].includes(shot)?shot:'rest'
 // No text required for a wordless performance. A stale V52 cue
 // must never replace the new speaker, including on a reload.
 q.line52={actor:73,at:'door',text:'Old cue'}
 q.line53={actor:shot==='listen'?68:75,gesture,emotion:'quiet',shot}
 q.clock=.93;q.speaking=true;q.mouth={open:.85,wide:.32}
 frame(shot,.86)
 scene.updateMatrixWorld(true)
 assert(!eli.visible)
 if(['portrait','listen','offer','cup','wide'].includes(shot))checkPoint('June / sightline')
 if(['cups','cup','offer','graft','wide'].includes(shot))checkPoint('June / good cup',.043)
 if(shot==='cups')checkPoint('Second cup',.043)
 if(shot==='offer'||shot==='cup')assert(pos('June / good cup').y>23.50)
 if(shot==='listen'||shot==='portrait'){
  const lip=find('June / articulation').geometry.attributes.position
  const gap=lip.getY(13*49+24)-lip.getY(8*49+24)
  assert.equal(gap>5,shot==='portrait')
 }
}
delete w.orchard53
w.talk=false;q.line53=null;q.speaking=false
const outcome=w.x52.outcome
for(const id of ['stay','boat','lease']){
 w.x52.outcome=id;frame()
 assert(find('Orchard / '+id).visible)
 assert.equal(find('Nursery / rooted stock').visible,id!=='boat')
 answers(id==='boat'?0:11)
}
w.x52.outcome=outcome
walk('h');key('e');travel('west')
// Follow each new ending using the same inspector as the live player.
// Check lens placement, the opening costs and the physical aftermath.
const clips=new Set()
const expected={
 borrowed:'coat',sleeve:'cuff',mark:'marks',brass:'lining',empty:'inventory',
 weigh:'scale',thirty:'scale',heavy:'pouch',number:'disc',firstVisit:'offer',
 visitBoat:'wide',thursday:'portrait',broken:'evidence',cup:'cup',
 phone:'receiver',friend:'mouthpiece',me:'mouthpiece',count:'valves',
 bunkSeal:'shirt',bunkCoat:'cuff',bunkBoth:'plates'
}
for(const [i,end] of ['amend','seal','coSign'].entries()){
 const t=tour53(i,end,i!==1,i===2)
 for(const at of t.play){
  if(!t.w.talk)continue
  const snap=JSON.stringify(t.w)
  s.step(t.w,t.q,.9,0)
  assert.equal(JSON.stringify(t.w),snap)
  clips.add(at)
  assert(c.matrixWorld.elements.every(Number.isFinite))
  if(expected[at])assert.equal(c.userData.shot,expected[at],at)
  if(at==='brass'||at==='heavy'||at==='broken'){
   assert(find('Dry Weight / Victoria plum').visible)
   checkPoint('Dry Weight / Victoria plum')
  }
  if(at==='weigh'){
   const hand=find('Scale / red needle'),cursor=find('Scale / brass cursor')
   assert(!cursor.visible&&hand.rotation.z>1.7)
   const a=structuredClone(t.w)
   a.orchard53.zero=true
   s.step(a,{...t.q,mass53:12},.9,0)
   assert(cursor.visible&&Math.abs(hand.rotation.z)<.001)
   const angle=cursor.rotation.z
   s.step(a,{...t.q,mass53:18},.9,0)
   assert(angle>cursor.rotation.z)
  }
  if(at==='number'){
   assert(find('Dry Weight / brass disc').visible)
   checkPoint('Dry Weight / brass disc')
  }
  if(at==='leave')assert(!find('Dry Weight / brass disc').visible)
  if(at==='phone'||at==='friend'){
   assert(find('Telephone / open line').visible)
   checkPoint('Motor house / black telephone')
  }
  if(at==='bunkCoat'||at==='bunkBoth'||at==='bunkSeal'){
   for(const [name,result] of [['pinned sleeve','amend'],['Thursday','seal'],['little stars','coSign']]){
    assert.equal(find('Dry Room / '+name).visible,result===end)
    if(result===end)checkPoint('Dry Room / '+name)
   }
  }
 }
}
for(const k in expected)assert(clips.has(k),k)
s.dispose();s.dispose()
assert.equal(scene.children.length,0)
assert.equal(assets.size,freed.size)
console.log('Orchard Rise camera and gangway passed',{original,frames,sightlines,steps,cues:clips.size,released:freed.size})
