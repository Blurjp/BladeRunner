import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin90,views90,portraits90,tram90} from './tram90.mjs'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const world=(x,y,z)=>new T.Vector3(origin90[0]+x,origin90[1]+y,origin90[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function stage(){
 const f=tram90(),r=f.root
 const get=name=>r.getObjectByName(name)
 function move(state){f.update(state);r.updateMatrixWorld()}
 function cast(a,b,reach=0){
  const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.004,a.distanceTo(b)+reach)
  return ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Sea squall')
 }
 const materials=new Map()
 r.traverse(o=>{if(o.material)materials.set(o.material.name,o.material)})
 move({})
 return {f,r,get,move,cast,mat:name=>materials.get(name)}
}

test('Two stops, a complete moving deck, a clear pier, and a continuous passage into the Cameo',()=>{
 const {f,r,move,cast,get}=stage()
 assert.deepEqual(origin90,[232,.155,10.34])
 for(const rail of [264,344]){
  const crossing=d=>cast(world(rail+d,1.37,.15),world(rail+d,1.37,2.99))
  move({t:1,rail,door:0})
  assert(crossing(.172))
  move({t:2,rail,door:.5})
  assert(!crossing(.281))
  assert(crossing(.837))
  move({t:3,rail,door:1})
  for(const dx of [-.988,-.673,.011,.682,.988])assert(!crossing(dx))
  for(const z of [1.206,1.421,1.537,1.787,2.097,2.26,2.61,3.28]){
   const hit=cast(world(rail,.287,z),world(rail,-.489,z))
   near(hit.point.y,origin90[1],.019)
  }
 }
 assert(!cast(world(257.94,1.417,0),world(357.884,1.417,0)))
 for(const dx of [-1.144,0,1.144])assert(!cast(world(343+dx,1.495,0),world(343+dx,1.495,-10.093)))
 const car=get('Cameo tram')
 for(let rail=264;rail<=344;rail++){
  f.update({t:rail/12,rail,speed:1,wet:false})
  near(car.position.x,rail)
  near(car.position.y,0)
  near(r.userData.rail,rail)
 }
 f.dispose()
})

test('Individual batches clear the aisle, the boarding bay and the entire lobby',()=>{
 const {f,r,move}=stage()
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(const rail of [264,344]){
  move({t:1.344,rail,door:1,lit:true})
  const inv=r.matrixWorld.clone().invert()
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const g=o.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   for(let j=0;j<(o.count??1);j++){
    m.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,a);m.multiply(a)}
    b.copy(g.boundingBox).applyMatrix4(m)
    const {x,y,z}=b.min,{x:X,y:Y,z:Z}=b.max
    if(Y<.018||y>1.97)continue
    const blocks=(l,h,u,v)=>x<h&&X>l&&z<v&&Z>u
    assert(!blocks(258,357.89,-1.29,1.29),o.name)
    assert(!blocks(341.851,344.149,-2.13,0),o.name)
    assert(!blocks(330.35,355.65,-10.12,-2.1),o.name)
    assert(!blocks(rail-.999,rail+.999,1.214,2.422),o.name)
    assert(!blocks(rail-5.28,rail+5.28,2.41,3.49),o.name)
   }
  })
 }
 f.dispose()
})

test('Both aspect ratios retain all clue centres, both faces, the brass punch and the silver glass',()=>{
 const {f,r,get,move}=stage()
 function lookup(view,aspect,aim=new T.Vector3(...view.target)){
  const eye=new T.Vector3(...view.eye),target=new T.Vector3(...view.target)
  const fov=360/Math.PI*Math.atan(Math.max(view.width/aspect,view.height)/(2*target.distanceTo(eye)))
  const camera=new T.PerspectiveCamera(fov,aspect,.01,44)
  camera.position.copy(eye)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  const p=aim.clone().project(camera)
  assert(Math.abs(p.x)<1&&Math.abs(p.y)<1)
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(p.x,p.y),camera)
  ray.far=eye.distanceTo(aim)+.287
  const hit=ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Sea squall')
  assert(hit,'Missed '+JSON.stringify(view))
  return hit.object
 }
 for(const aspect of [16/9,9/16])for(const rail of [264,302.6,344]){
  for(let site=0;site<=6;site++){
   move({t:2.491,rail,site,speed:.8,lit:true,wet:true,boarded:true})
   const view=views90(site,rail)
   assert.equal(lookup(view,aspect).userData.site,site)
   const portrait=portraits90(site,rail)
   if(site===1||site===5){
    const head=get((site===1?'Evelyn Brooks':'Lionel Finch')+' / head')
    assert.equal(lookup(portrait,aspect,head.getWorldPosition(new T.Vector3())).parent,head)
    assert.equal(lookup(portrait,aspect,new T.Vector3(...view.target)).userData.site,site)
   }else assert.equal(portrait,null)
   if(site===2){
    const mirror=get('Silver glass')
    assert.equal(lookup(view,aspect,mirror.getWorldPosition(new T.Vector3())).parent,mirror)
    assert.equal(lookup(view,aspect,world(rail+3.244,1.072,3.795)).userData.site,2)
   }
  }
 }
 f.dispose()
})

test('Power changes market and cinema together. All three unique exposures reach the gate and the screen',()=>{
 const {f,get,move,mat}=stage()
 move({t:1,lit:false,site:4})
 const bright=mat('Fish market lighting').color.r
 const sign=mat('Cameo marquee').color.r
 const frames=['EMPTY AISLE','SILVER GLASS','TURNED PALMS']
 const seen=new Set()
 for(let index=0;index<3;index++){
  move({t:index+3,lit:true,index,site:4})
  assert(mat('Fish market lighting').color.r<bright)
  assert(mat('Cameo marquee').color.r>sign)
  for(const [j,title] of frames.entries()){
   assert.equal(get(title).visible,index===j)
   assert.equal(get('Screen / '+title).visible,index===j)
  }
  const map=mat(frames[index]+' glass').map
  assert.equal(map,mat(frames[index]+' projection').map)
  seen.add(map)
  assert(map.image.data.length===480*256*4)
 }
 assert.equal(seen.size,3)
 move({t:9,index:2,lit:false})
 assert(!get('Screen / TURNED PALMS').visible)
 assert(get('TURNED PALMS').visible)
 f.dispose()
})

test('Five notices, ticket memory, moving weather and reliable disposal',()=>{
 const {f,r,get,move}=stage()
 const notices=['FIRST SHOW','FULL REEL','SHOW CANCELLED','STILL ONLY','LIVE TONIGHT']
 for(const decision of [4,2,1,3,0]){
  move({t:decision,site:6,decision,wet:!!decision,boarded:decision===2})
  for(const [j,name] of notices.entries())assert.equal(get(name).visible,decision===j)
  assert.equal(get('Clipped stub').visible,decision===2)
  assert.equal(get('Sea squall').visible,!!decision)
 }
 const resources=new Set()
 let draws=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  draws++
  resources.add(o.geometry);resources.add(o.material)
  if(o.material.map)resources.add(o.material.map)
  if(o.isInstancedMesh)resources.add(o)
  tris+=o.geometry.index.count/3*(o.count??1)
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert(draws<315&&tris>125000&&tris<212000)
 let released=0
 for(const asset of resources)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,resources.size)
 assert.equal(r.parent,null)
 f.update({t:17})
 assert.equal(r.children.length,0)
})
