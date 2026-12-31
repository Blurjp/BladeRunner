import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin95,lane95,views95,portraits95} from './lane95.mjs'

const point=(x,y,z)=>new T.Vector3(x+origin95[0],y+origin95[1],z+origin95[2])
function sample(){
 const f=lane95(),r=f.root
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

test('A connected front deck, three rooms and a covered return with working rear doors',()=>{
 const {f,r,step,cast}=sample()
 const bounds=[],centres=[808,836,864]
 bounds.push([792.78,882.78,-1.23,1.23],[797.65,874.35,-16.2,-13.8])
 for(const x of centres)bounds.push([x-.78,x+.78,-13.8,-1.23],[x-10.35,x+10.35,-10.12,-2.1])
 const g=new T.Matrix4(),matrix=new T.Matrix4(),b=new T.Box3()
 const inverse=r.matrixWorld.clone().invert()
 for(let k=0;k<=4;k++){
  step(2.232*k,{site:(k*3)%8,service:k,side:k%3,dial:k%3,wet:!!(k%2),served:k===2,decision:k})
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const shape=o.geometry
   if(!shape.boundingBox)shape.computeBoundingBox()
   for(let i=0;i<(o.count??1);i++){
    matrix.multiplyMatrices(inverse,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(i,g);matrix.multiply(g)}
    b.copy(shape.boundingBox).applyMatrix4(matrix)
    const {x,y,z}=b.min,{x:u,y:v,z:w}=b.max
    if(v<.019||y>2.28)continue
    for(const [l,h,s,t] of bounds)if(x<h&&u>l&&z<t&&w>s)assert(false,o.name+JSON.stringify(b))
   }
  })
 }
 const floor=(x,z)=>{
  const hit=cast(point(x,.25,z),point(x,-.05,z))
  assert(hit&&Math.abs(hit.point.y-origin95[1])<.019,'Missing floor at '+x+' / '+z)
 }
 for(const x of centres){
  for(const dx of [-.773,.774])assert(!cast(point(x+dx,1.55,.6),point(x+dx,1.55,-16.17)))
  for(const z of [-1.23,-1.34,-1.47,-2.2,-4.5,-9.65,-10.12,-11.15,-13.6,-13.82,-15.1,-16.17])floor(x,z)
  for(const dx of [-1.49,1.69]){
   assert(cast(point(x+dx,.32,-.76),point(x+dx,.32,-1.899)))
   assert(cast(point(x+dx,1.3,-9.83),point(x+dx,1.3,-14.831)))
  }
 }
 f.dispose()
})

test('Eight active stations and three faces are framed on both sides of the transcript',()=>{
 const {f,step,cast,get}=sample()
 for(const i of [null,undefined,NaN,7.2,-1,8])assert.equal(views95(i),null)
 for(let site=0;site<8;site++){
  step(1.843,{site,decision:2,wet:true,side:1,served:true,dial:1})
  const {eye,target,width,height}=views95(site),a=new T.Vector3(...eye),b=new T.Vector3(...target)
  const hit=cast(a,b,.441)
  assert.equal(hit?.object.userData.site,site,site+' hit '+hit?.object.name)
  const face=portraits95(site)
  if(![0,2,4].includes(site))assert.equal(face,null)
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
    const head=get(['Grace Ford','Hugh Ward','Enid Ward'][site>>1]+' / head')
    const where=head.getWorldPosition(new T.Vector3())
    clear(where)
    assert(cast(a,where)?.object.parent===head,head.name)
   }
   if(site<6&&site%2){
    for(let i=0;i<3;i++){
     const title=(site===5?['LEFT','CENTER','RIGHT']:['I','II','III'])[i]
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

test('Service signs, tide, dispatch loads and the three physical selectors track story state',()=>{
 const {f,r,step,get}=sample()
 const destinations=['STANDBY','PUBLIC WALK','NIGHT KEY','ROOMS SEALED','SHARED WATCH']
 const fares=['ON CALL','SCHOOL RUN','STAFF ONLY','WORKS VAN','EXTRA TRIP']
 const cargo=['Waiting','Hot box','Returned']
 const dry=get('High water').position.y
 const twist=get('Enid Ward / spring rule').rotation.z
 for(let n=0;n<5;n++){
  const dial=n%3
  step(n+1,{site:5,dial,side:dial,wet:true,served:n>1,decision:n,service:4-n})
  assert.equal(r.userData.service,4-n)
  assert.equal(get('Survey slide').position.x,(dial-1)*.351)
  assert(get('High water').position.y>dry+.8)
  assert(get('Squall').visible)
  assert.equal(get('Breakfast served').visible,n>1)
  for(const [j,name] of destinations.entries())assert.equal(get(name).visible,n===j)
  for(const [j,name] of fares.entries())assert.equal(get(name).visible,4-n===j)
  for(const [j,name] of cargo.entries())assert.equal(get(name).visible,j===dial)
  for(const i of [1,3,5]){
   step(n+1.2,{site:i,dial})
   for(let j=0;j<3;j++)assert.equal(get('Index '+i+' / '+j).visible,dial===j)
   if(i===3)assert(get('Hammer '+dial).rotation.x<0)
   if(i===1)assert(get('Pressure '+dial).rotation.z<0)
  }
 }
 assert(get('Enid Ward / spring rule').rotation.z!==twist)
 step(NaN,{site:8,dial:-1,side:4,decision:99})
 assert.equal(r.userData.site,-1)
 assert.equal(r.userData.dial,1)
 assert(!get('Squall').visible)
 f.dispose();f.dispose()
 assert.equal(r.children.length,0)
})
