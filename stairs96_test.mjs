import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin96,stairs96,views96,portraits96} from './stairs96.mjs'

const point=(x,y,z)=>new T.Vector3(x+origin96[0],y+origin96[1],z+origin96[2])
function sample(){
 const f=stairs96(),r=f.root
 const get=name=>r.getObjectByName(name)
 function step(t,p){f.update(t,p);r.updateMatrixWorld(true)}
 // Raycast individual visible meshes. Ignore steam and the panes of glass.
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


test('A continuous street, two entrances, clear corridors and two floors connected by 32 treads',()=>{
 const {f,r,step,cast}=sample()
 const bounds=[[882.78,960.78,-1.23,1.23,0],[894.22,895.78,-2.1,-1.23,0],[942.22,943.78,-2.1,-1.23,0]]
 for(let k=0;k<3;k++){
  const y=k*4.4
  bounds.push([942.22,943.78,-11.55,-10.12,y],[941.85,944.15,-14,-11.55,y])
  if(k===2)bounds.push([888,951,-10.12,-2.1,y])
  else bounds.push([888,903.78,-10.12,-2.1,y],[918.22,951,-10.12,-2.1,y],[903.78,918.22,-10.12,-8.72,y],[903.78,918.22,-5.28,-2.1,y])
 }
 const g=new T.Matrix4(),matrix=new T.Matrix4(),b=new T.Box3(),inv=r.matrixWorld.clone().invert()
 const violations=new Map()
 for(let k=0;k<3;k++){
  step(2.232*k,{site:(k*3)%8,gate:1,level:k,side:k,dial:k,wet:!!k})
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const shape=o.geometry
   if(!shape.boundingBox)shape.computeBoundingBox()
   for(let i=0;i<(o.count??1);i++){
    matrix.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(i,g);matrix.multiply(g)}
    b.copy(shape.boundingBox).applyMatrix4(matrix)
    const {x,y,z}=b.min,{x:u,y:v,z:w}=b.max
    for(const [l,h,s,t,a] of bounds){
     if(y>a+2.28||v<a+.019||(s< -10.12&&a!==k*4.4))continue
     if(x<h&&u>l&&z<t&&w>s)violations.set(o.name,JSON.stringify(b))
    }
   }
  })
 }
 assert(!violations.size,JSON.stringify([...violations]))
 const floor=(x,z,y=0,limit=.019)=>{
  const hit=cast(point(x,y+.25,z),point(x,y-.15,z))
  assert(hit&&Math.abs(hit.point.y-origin96[1]-y)<limit,'Missing floor at '+x+' / '+z+' / '+y)
 }
 for(const x of [895,943]){
  for(const dx of [-.773,.774])assert(!cast(point(x+dx,1.55,.6),point(x+dx,1.55,-9.967)))
  for(const z of [-1.23,-1.34,-1.47,-2.2,-4.5,-9.65])floor(x,z)
 }
 step(2.7,{locked:true})
 assert(cast(point(895,1.45,0),point(895,1.45,-2.11)))
 assert(!cast(point(943,1.45,0),point(943,1.45,-2.11)))
 for(let k=0;k<=32;k++){
  const x=904+k*14/32,y=k*4.4/32
  floor(x,-7,y,.08)
 }
 for(const dz of [-1.22,.04,1.22]){
  assert(!cast(point(903.985,1.501,-7+dz),point(918.076,5.94,-7+dz)))
  assert(cast(point(903.588,5.007,-7+dz),point(904.511,5.007,-7+dz)))
 }
 f.dispose()
})

test('Cabin floor tracks the ride, all other landing doors remain closed',()=>{
 const {f,step,get,cast}=sample()
 for(let j=0;j<=8;j++){
  const height=j*1.1
  step(1+j,{gate:1,height})
  assert.equal(get('Lift car').position.y,height)
  for(let k=0;k<3;k++){
   const drag=(dx)=>cast(point(943+dx,4.4*k+1.491,-9.53),point(943+dx,4.4*k+1.491,-12.41))
   if(k*4.4===height){
    for(const dx of [-.779,0,.779])assert(!drag(dx))
    const hit=cast(point(943,height+.233,-12.8),point(943,height-.09,-12.8))
    assert(hit&&Math.abs(hit.point.y-origin96[1]-height)<.002)
   }else assert(drag(.559))
  }
 }
 step(9.6,{gate:0,height:8.8})
 assert(cast(point(943.158,10,-9.41),point(943.158,10,-11.46)))
 f.dispose()
})

test('Eight active stations and four faces are framed on both sides of the transcript',()=>{
 const {f,step,cast,get}=sample()
 for(const i of [null,undefined,NaN,7.2,-1,8])assert.equal(views96(i),null)
 for(let site=0;site<8;site++){
  step(1.843,{site,decision:2,wet:true,side:1,served:true,dial:1})
  const {eye,target,width,height}=views96(site),a=new T.Vector3(...eye),b=new T.Vector3(...target)
  const hit=cast(a,b,.441)
  assert.equal(hit?.object.userData.site,site,site+' hit '+hit?.object.name)
  const face=portraits96(site)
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
    const head=get(['Grace Ford','Ruth Ward',null,'June Ford',null,'Omar Bell'][site]+' / head')
    const where=head.getWorldPosition(new T.Vector3())
    clear(where)
    assert(head.getObjectById(cast(a,where)?.object.id),head.name)
   }
   if([2,4,6].includes(site)){
    for(let i=0;i<3;i++){
     const title=(site===6?['LEFT','CENTER','RIGHT']:['I','II','III'])[i]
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


test('Prior decisions, parcel custody, relay and weather reset on a reload',()=>{
 const {f,r,step,get}=sample()
 const host=new T.Scene()
 host.add(r)
 const relays=['STANDBY','ON AIR','HOUSE ONLY','LINE DOWN','SECOND LINE']
 const keys=['NO ENTRY','PUBLIC WALK','NIGHT KEY','SEALED','SHARED WATCH']
 for(let j=4;j>=0;j--){
  const side=j%3,dial=(j+1)%3,wet=j%2===1,site=2+2*side
  step(j+.5,{site,prior:j,decision:j,side,dial,wet})
  assert.equal(get('Parcel at desk').visible,side===0)
  assert.equal(get('Returned box').visible,side===2)
  assert.equal(get('Salt rain').visible,wet)
  assert.equal(get('Window rivulets').visible,wet)
  for(let i=0;i<5;i++){
   assert.equal(get(relays[i]).visible,i===j)
   assert.equal(get(keys[i]).visible,i===j)
  }
  for(let i=0;i<3;i++)assert.equal(get('Index '+site+' / '+i).visible,i===dial)
 }
 step(NaN,{site:9,dial:-1,prior:1.2,decision:Infinity,gate:-3,height:31})
 assert.equal(r.userData.gate,0)
 assert.equal(r.userData.height,8.8)
 assert.equal(r.userData.site,-1)
 assert.equal(r.userData.prior,0)
 assert.equal(r.userData.decision,0)
 const released=new Set()
 const watch=obj=>{
  if(!obj||released.has(obj))return
  released.add(obj)
  obj.addEventListener('dispose',()=>assert(released.delete(obj)))
 }
 r.traverse(o=>{watch(o.geometry);watch(o.material);if(o.isInstancedMesh)watch(o)})
 f.dispose()
 f.dispose()
 assert.equal(released.size,0)
 assert.equal(host.children.length,0)
})
