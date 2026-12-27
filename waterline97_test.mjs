import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin97,waterline97,views97,portraits97,anchors97} from './waterline97.mjs'

const point=(x,y,z)=>new T.Vector3(x+origin97[0],y+origin97[1],z+origin97[2])
function sample(){
 const f=waterline97(),r=f.root
 const get=name=>r.getObjectByName(name)
 function step(t,p){f.update(t,p);r.updateMatrixWorld(true)}
 // Raycast individual visible meshes. Ignore the spray and the panes of glass.
 function cast(a,b,margin=.001){
  const ray=new T.Ray(a,b.clone().sub(a).normalize()),far=a.distanceTo(b)+margin
  const hits=[]
  r.traverseVisible(o=>{
   if(o.isMesh&&!o.material.transparent)o.raycast({ray,near:.0001,far},hits)
  })
  return hits.sort((a,b)=>a.distance-b.distance)[0]
 }
 step(0,{})
 return {f,r,step,get,cast}
}



test('Quays, booth recesses, both entries and cabin retain full walk clearance',()=>{
 const {f,r,step,cast}=sample()
 const launches=[1006,1051,1096]
 const bounds=[[960.78,1009.78,-1.23,1.23],[1092.22,1148.78,-1.23,1.23],
  [1103,1144,-10.12,-2.1],[1103,1103.8,-12.5,-10.12],[1108.2,1120.8,-12.5,-10.12],
  [1125.2,1137.8,-12.5,-10.12],[1142.2,1144,-12.5,-10.12]]
 for(const x of [1106,1140])bounds.push([x-.78,x+.78,-2.1,-1.23])
 const g=new T.Matrix4(),matrix=new T.Matrix4(),b=new T.Box3(),inv=r.matrixWorld.clone().invert()
 const violations=new Map()
 for(let i=0;i<launches.length;i++){
  const launch=launches[i],moving=i===1
  step(3+i,{launch,gate:moving?0:1,weather:i,decision:i,prior:i,side:i,site:i===0?1:i===1?3:5})
  const areas=[...bounds,[launch-6.28,launch+6.28,2.41,5.49]]
  if(!moving)areas.push([launch-.78,launch+.78,1.23,2.41])
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const shape=o.geometry
   if(!shape.boundingBox)shape.computeBoundingBox()
   for(let k=0;k<(o.count??1);k++){
    matrix.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(k,g);matrix.multiply(g)}
    b.copy(shape.boundingBox).applyMatrix4(matrix)
    const {x,y,z}=b.min,{x:u,y:v,z:w}=b.max
    for(const [l,h,s,t] of areas){
     if(y>2.28||v<.019)continue
     if(x<h&&u>l&&z<t&&w>s)violations.set(o.name,JSON.stringify(b))
    }
   }
  })
  const floor=(x,z)=>{
   const hit=cast(point(x,.093,z),point(x,-.091,z))
   assert(hit&&Math.abs(hit.point.y-origin97[1])<.02,'No floor '+[x,z])
  }
  for(const dx of [-6.27,0,6.27])for(const z of [2.423,4,5.48])floor(launch+dx,z)
  if(!moving)for(const z of [1.21,1.32,1.676,2.271,2.379])floor(launch,z)
 }
 assert(!violations.size,JSON.stringify([...violations]))
 for(const x of [1106,1140]){
  for(const dx of [-.773,.774])assert(!cast(point(x+dx,1.55,.6),point(x+dx,1.55,-9.967)))
 }
 f.dispose()
})

test('Kite locks during travel and exposes only one gangway at a time',()=>{
 const {f,step,get,cast}=sample()
 for(const launch of [1006,1047,1081,1096,1006]){
  for(const gate of [0,1]){
   step(1.417,{launch,gate,x:launch,z:3.81})
   assert.equal(get('Kite').position.x,launch)
   const board=(x,z)=>cast(point(x,.754,z-.331),point(x,.754,z+.32))
   for(const x of [1006,1096])for(const dx of [-.755,0,.755]){
    const hit=board(x+dx,1.334)
    assert.equal(!hit,gate===1&&launch===x)
   }
   assert.equal(!board(launch,2.291),gate===1&&[1006,1096].includes(launch))
   for(const i of [3,4]){
    const v=views97(i,launch)
    const target=anchors97(i,launch)
    assert.deepEqual(v.target,target)
    assert.equal(target[0]-origin97[0],launch+(i===3?-4:4))
    assert(v.eye[2]<target[2])
   }
  }
 }
 f.dispose()
})
test('Eight active stations and four faces are framed on both sides of the transcript',()=>{
 const {f,step,cast,get}=sample()
 for(const i of [null,undefined,NaN,7.2,-1,8])assert.equal(views97(i),null)
 for(let site=0;site<8;site++){
  step(1.843,{site,launch:1051,decision:2,weather:0,side:site===5?2:1,dial:1})
  const {eye,target,width,height}=views97(site,1051),a=new T.Vector3(...eye),b=new T.Vector3(...target)
  const hit=cast(a,b,.441)
  assert.equal(hit?.object.userData.site,site,site+' hit '+hit?.object.name)
  const face=portraits97(site,1051)
  if(![0,1,3,5].includes(site))assert.equal(face,null)
  for(const [w,h] of [[1080,640],[414,736]]){
   const aspect=w/h,wide=aspect>=1.18
   const span=wide?.466:.918,vert=wide?.68:.37
   const fov=360/Math.PI*Math.atan(Math.max(width/(aspect*span),height/vert)/(2*a.distanceTo(b)))
   const c=new T.PerspectiveCamera(fov,aspect,.04,220)
   c.position.copy(a);c.lookAt(b)
   c.setViewOffset(w,h,wide?.238*w:0,wide?0:.246*h,w,h)
   c.updateMatrixWorld(true)
   const clear=(p)=>{
    const v=p.clone().project(c)
    assert(v.z<1&&v.z>0&&v.x>-.99&&v.y<.91&&(wide?v.x<0&&v.y>-.98:v.x<.99&&v.y>.014),JSON.stringify([site,aspect,v]))
   }
   clear(b)
   if(face){
    const head=get(['June Ford','Omar Bell',null,'Kit West',null,'Elsie Shaw'][site]+' / head')
    const where=head.getWorldPosition(new T.Vector3())
    clear(where)
    assert(head.getObjectById(cast(a,where)?.object.id),head.name)
   }
   if([2,4,6].includes(site)){
    for(let i=0;i<3;i++){
     const title=(site===6?['BELL','VOICE','RETURN']:site===4?['SLOW','NORMAL','FAST']:['DAWN','NOON','DUSK'])[i]
     const p=get('Dial '+site+' / '+title).getWorldPosition(new T.Vector3())
     clear(p)
     const h=cast(a,p,.028)
     assert.equal(h?.object.userData.index,i,'Control '+title+' obstructed by '+h?.object.name)
    }
   }
  }
 }
 f.dispose()
})



test('Both channel bands, played speed and side results survive transitions',()=>{
 const {f,r,step,get}=sample()
 const host=new T.Scene()
 host.add(r)
 const files=['AWAITING FILE','OPEN LOG','LIVE CALL','CUT OFF','PAIRED LINE']
 const keys=['NO LINE','ON AIR','HOUSE ONLY','LINE DOWN','SECOND LINE']
 for(let j=4;j>=0;j--){
  const side=j%3,dial=(j+1)%3,weather=j%3,site=2+2*side
  step(j+.5,{site,prior:j,decision:j,side,dial,weather,launch:1051,phase:3,speed:.874})
  assert.equal(get('Winding key on Kite').visible,side===1)
  assert.equal(get('Winding key in booth').visible,side===2)
  assert.equal(get('Sea rain').visible,!weather)
  assert.equal(get('Bow spray').visible,true)
  assert.equal(get('Spindle tidal basin').material.uniforms.speed.value,-.874)
  for(const s of [-1,1])assert.equal(get('Recording boundary '+s).position.x,1051+s*(weather?24:12))
  for(let i=0;i<5;i++){
   assert.equal(get(files[i]).visible,i===j)
   assert.equal(get(keys[i]).visible,i===j)
  }
  for(let i=0;i<3;i++)assert.equal(get('Index '+site+' / '+i).visible,i===dial)
 }
 step(.13,{site:5,side:2})
 assert(Math.abs(get('Fog bell').rotation.z)>.01)
 step(.13,{site:5,side:1})
 assert.equal(get('Fog bell').rotation.z,0)
 step(2,{site:4,dial:0,launch:1051})
 const slow=Math.abs(get('Wax cylinder').rotation.x)
 step(2,{site:4,dial:2,launch:1051})
 assert(Math.abs(get('Wax cylinder').rotation.x)>slow)
 step(NaN,{site:9,dial:-1,prior:1.2,decision:Infinity,gate:-3,launch:Infinity})
 assert.equal(r.userData.gate,0)
 assert.equal(r.userData.launch,1006)
 assert.equal(r.userData.site,-1)
 assert.equal(r.userData.prior,0)
 assert.equal(r.userData.decision,0)
 const released=new Set()
 const watch=obj=>{
  if(!obj||released.has(obj))return
  released.add(obj)
  obj.addEventListener('dispose',()=>assert(released.delete(obj)))
 }
 r.traverse(o=>{watch(o.geometry);watch(o.material);watch(o.material?.map);if(o.isInstancedMesh)watch(o)})
 f.dispose();f.dispose()
 assert.equal(released.size,0)
 assert.equal(host.children.length,0)
})
